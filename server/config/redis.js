import Redis from "ioredis";
import { MemoryStore } from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import logger from "../utils/logger.js";

const MAX_RECONNECT_ATTEMPTS = 10;
const CONNECT_TIMEOUT_MS = 5000;
const RELEASE_LOCK_LUA = `
if redis.call("get", KEYS[1]) == ARGV[1] then
  return redis.call("del", KEYS[1])
else
  return 0
end
`;

let redisClient = null;
let overrideClient = null;
let initialized = false;
let warnedUnavailable = false;

/**
 * Returns the active ioredis client, or null when REDIS_URL is unconfigured
 * (or during automated tests unless injected via `_setRedisClientForTests`).
 */
export function getRedisClient() {
  if (overrideClient !== null) return overrideClient;
  if (initialized) return redisClient;
  initialized = true;

  const url = (process.env.REDIS_URL || "").trim();
  const isTestRunner = process.env.NODE_ENV === "test" || process.env.NODE_TEST_CONTEXT !== undefined;
  if (!url || isTestRunner) {
    return null;
  }

  if (!/^rediss?:\/\//i.test(url)) {
    logger.warn(
      "REDIS_URL must start with redis:// or rediss:// (do not include 'redis-cli --tls -u'); running in fail-open mode"
    );
    return null;
  }

  try {
    const client = new Redis(url, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      connectTimeout: CONNECT_TIMEOUT_MS,
      retryStrategy(times) {
        if (times > MAX_RECONNECT_ATTEMPTS) {
          logger.warn(
            { attempts: times },
            "Redis reconnect limit reached; continuing in fail-open fallback mode"
          );
          return null;
        }
        return Math.min(times * 1000, 30_000);
      },
    });

    client.on("ready", () => {
      warnedUnavailable = false;
      logger.info("Redis connection ready");
    });

    client.on("error", (err) => {
      if (!warnedUnavailable) {
        warnedUnavailable = true;
        logger.warn({ err: err?.message }, "Redis error; failing open to local/Mongo fallback");
      }
    });

    client.connect().catch((err) => {
      if (!warnedUnavailable) {
        warnedUnavailable = true;
        logger.warn({ err: err?.message }, "Redis initial connect failed; running in fail-open mode");
      }
    });

    redisClient = client;
  } catch (err) {
    logger.warn({ err: err?.message }, "Failed to initialize Redis client; running in fail-open mode");
    redisClient = null;
  }

  return redisClient;
}

export function isRedisReady() {
  const client = getRedisClient();
  return Boolean(client && client.status === "ready");
}

export async function closeRedis() {
  const client = overrideClient !== null ? overrideClient : redisClient;
  if (!client) return;
  try {
    if (typeof client.quit === "function" && client.status === "ready") {
      await client.quit();
    } else if (typeof client.disconnect === "function") {
      client.disconnect();
    }
  } catch (err) {
    logger.warn({ err: err?.message }, "Error while closing Redis client");
  } finally {
    if (overrideClient === null) {
      redisClient = null;
      initialized = false;
    }
  }
}

export async function cacheGetJson(key) {
  const client = getRedisClient();
  if (!client || client.status !== "ready") return null;
  try {
    const raw = await client.get(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    logger.warn({ key, err: err?.message }, "Redis cacheGetJson failed; failing open");
    return null;
  }
}

export async function cacheSetJson(key, value, ttlSeconds = 300) {
  const client = getRedisClient();
  if (!client || client.status !== "ready") return false;
  try {
    const serialized = JSON.stringify(value);
    const ttl = Math.max(1, Math.floor(ttlSeconds));
    await client.set(key, serialized, "EX", ttl);
    return true;
  } catch (err) {
    logger.warn({ key, err: err?.message }, "Redis cacheSetJson failed; failing open");
    return false;
  }
}

export async function cacheDelete(key) {
  const client = getRedisClient();
  if (!client || client.status !== "ready") return false;
  try {
    await client.del(key);
    return true;
  } catch (err) {
    logger.warn({ key, err: err?.message }, "Redis cacheDelete failed; failing open");
    return false;
  }
}

/**
 * Acquires a distributed lock via `SET key owner PX ttl NX`.
 * Returns:
 *   true  -> lock acquired
 *   false -> lock currently held by another worker
 *   null  -> Redis unavailable or errored (caller should use local/Mongo fallback)
 */
export async function acquireRedisLock(key, ownerToken, ttlMs = 60_000) {
  const client = getRedisClient();
  if (!client || client.status !== "ready") return null;
  try {
    const result = await client.set(key, ownerToken, "PX", Math.max(1000, Math.floor(ttlMs)), "NX");
    return result === "OK";
  } catch (err) {
    logger.warn({ key, err: err?.message }, "Redis acquireRedisLock failed; failing open");
    return null;
  }
}

/**
 * Safely releases a distributed lock only if the stored value matches `ownerToken`.
 */
export async function releaseRedisLock(key, ownerToken) {
  const client = getRedisClient();
  if (!client || client.status !== "ready") return false;
  try {
    const res = await client.eval(RELEASE_LOCK_LUA, 1, key, ownerToken);
    return Number(res) === 1;
  } catch (err) {
    logger.warn({ key, err: err?.message }, "Redis releaseRedisLock failed");
    return false;
  }
}

/**
 * express-rate-limit v8 compatible store that uses RedisStore when Redis is ready
 * and seamlessly falls back to an isolated MemoryStore when Redis is unset,
 * disconnected, or throws at runtime.
 */
export class FailOpenRateLimitStore {
  constructor(prefix, { redisStoreFactory = null } = {}) {
    this.prefix = prefix;
    this.localKeys = false;
    this.memoryStore = new MemoryStore();
    this.redisStore = null;
    this.redisStoreClient = null;
    this.redisStoreFactory = redisStoreFactory;
    this.initOptions = null;
  }

  init(options) {
    this.initOptions = options;
    this.memoryStore.init(options);
    this.#getRedisStore();
  }

  #getRedisStore() {
    const client = getRedisClient();
    if (!client || client.status !== "ready") return null;

    if (this.redisStore && this.redisStoreClient === client) {
      return this.redisStore;
    }

    try {
      const store = this.redisStoreFactory
        ? this.redisStoreFactory(client, this.prefix)
        : new RedisStore({
            prefix: this.prefix,
            sendCommand: (...args) => client.call(...args),
          });
      if (this.initOptions && typeof store.init === "function") {
        store.init(this.initOptions);
      }
      this.redisStore = store;
      this.redisStoreClient = client;
      return store;
    } catch (err) {
      logger.warn({ prefix: this.prefix, err: err?.message }, "RedisStore init failed; using MemoryStore");
      this.redisStore = null;
      this.redisStoreClient = null;
      return null;
    }
  }

  async get(key) {
    const store = this.#getRedisStore();
    if (store && typeof store.get === "function") {
      try {
        return await store.get(key);
      } catch (err) {
        logger.warn({ prefix: this.prefix, err: err?.message }, "Redis rate-limit get failed; falling back");
      }
    }
    return this.memoryStore.get(key);
  }

  async increment(key) {
    const store = this.#getRedisStore();
    if (store) {
      try {
        return await store.increment(key);
      } catch (err) {
        logger.warn({ prefix: this.prefix, err: err?.message }, "Redis rate-limit increment failed; falling back");
      }
    }
    return this.memoryStore.increment(key);
  }

  async decrement(key) {
    const store = this.#getRedisStore();
    if (store) {
      try {
        return await store.decrement(key);
      } catch (err) {
        logger.warn({ prefix: this.prefix, err: err?.message }, "Redis rate-limit decrement failed; falling back");
      }
    }
    return this.memoryStore.decrement(key);
  }

  async resetKey(key) {
    const store = this.#getRedisStore();
    if (store) {
      try {
        return await store.resetKey(key);
      } catch (err) {
        logger.warn({ prefix: this.prefix, err: err?.message }, "Redis rate-limit resetKey failed; falling back");
      }
    }
    return this.memoryStore.resetKey(key);
  }

  async resetAll() {
    if (this.redisStore && typeof this.redisStore.resetAll === "function") {
      try {
        await this.redisStore.resetAll();
      } catch {
        // Ignore Redis resetAll failure on fail-open store
      }
    }
    if (typeof this.memoryStore.resetAll === "function") {
      await this.memoryStore.resetAll();
    }
  }

  async shutdown() {
    if (typeof this.memoryStore.shutdown === "function") {
      await this.memoryStore.shutdown();
    }
  }
}

export function createFailOpenRateLimitStore(prefix, opts) {
  return new FailOpenRateLimitStore(prefix, opts);
}

// ── Test Hooks ────────────────────────────────────────────────────────────────
export function _setRedisClientForTests(client) {
  overrideClient = client;
}

export function _resetRedisForTests() {
  overrideClient = null;
  redisClient = null;
  initialized = false;
  warnedUnavailable = false;
}
