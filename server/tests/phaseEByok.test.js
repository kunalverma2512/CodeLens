import { describe, it, afterEach } from "node:test";
import assert from "node:assert/strict";
import {
  encryptUserAiKey,
  decryptUserAiKey,
  maskApiKey,
  redactApiKeys,
} from "../utils/cryptoHelper.js";
import User from "../models/User.js";
import ApexConversation from "../models/ApexConversation.js";
import CodeforcesProfile from "../models/CodeforcesProfile.js";
import GithubData from "../models/GithubData.js";
import UserRepository, { PUBLIC_USER_PROJECTION } from "../modules/user/repository.js";
import UserService from "../modules/user/service.js";
import { saveAiKeySchema } from "../modules/user/validation.js";
import AiService from "../modules/ai/service.js";
import {
  isAuthLlmError,
  validateGeminiApiKey,
  _setClientFactoryForTests,
  resetAiClientForTests,
} from "../modules/ai/llmClient.js";

const FAKE_KEY = "AIzaSyTestFakeKey1234567890abcd9xQp";

describe("Phase E — BYOK AES-256-GCM + AAD encryption & redaction", () => {
  const origAiKey = process.env.AI_KEY_ENCRYPTION_KEY;

  afterEach(() => {
    if (origAiKey === undefined) delete process.env.AI_KEY_ENCRYPTION_KEY;
    else process.env.AI_KEY_ENCRYPTION_KEY = origAiKey;
  });

  it("encrypts and decrypts bound to userId AAD and rejects cross-user tampering", () => {
    process.env.AI_KEY_ENCRYPTION_KEY = "a".repeat(64);
    const enc = encryptUserAiKey(FAKE_KEY, "user-1");
    assert.ok(enc.startsWith("enc:ai:v1:"));
    assert.equal(enc.includes(FAKE_KEY), false);

    assert.equal(decryptUserAiKey(enc, "user-1"), FAKE_KEY);
    assert.equal(decryptUserAiKey(enc, "user-2"), null, "Must fail AAD check for different user");
    assert.equal(decryptUserAiKey("plain-legacy", "user-1"), null);
    assert.equal(maskApiKey(FAKE_KEY), "AIza••••9xQp");
    assert.equal(redactApiKeys(`Bad key ${FAKE_KEY} rejected`), "Bad key [REDACTED_API_KEY] rejected");
  });

  it("PUBLIC_USER_PROJECTION excludes aiConfig.gemini.encryptedApiKey", () => {
    assert.ok(PUBLIC_USER_PROJECTION.includes("-aiConfig.gemini.encryptedApiKey"));
  });

  it("saveAiKeySchema accepts valid AIza keys and rejects malformed values", () => {
    assert.equal(saveAiKeySchema.safeParse({ apiKey: FAKE_KEY }).success, true);
    assert.equal(saveAiKeySchema.safeParse({ apiKey: "sk-not-gemini-1234567890" }).success, false);
    assert.equal(saveAiKeySchema.safeParse({ apiKey: "AIzaShort" }).success, false);
  });
});

describe("Phase E — BYOK validation & UserService CRUD", () => {
  const origUserFindById = User.findById;
  const origUserUpdate = User.findByIdAndUpdate;

  afterEach(() => {
    User.findById = origUserFindById;
    User.findByIdAndUpdate = origUserUpdate;
    resetAiClientForTests();
  });

  it("validateGeminiApiKey maps auth errors to 400 INVALID_API_KEY and rate limits to 429", async () => {
    assert.equal(isAuthLlmError({ status: 401 }), true);
    assert.equal(isAuthLlmError({ status: 400, message: "API_KEY_INVALID" }), true);
    assert.equal(isAuthLlmError({ status: 500 }), false);

    _setClientFactoryForTests(() => ({
      models: {
        async generateContent() {
          const err = new Error("API key not valid");
          err.status = 400;
          throw err;
        },
      },
    }));
    await assert.rejects(
      () => validateGeminiApiKey(FAKE_KEY),
      (err) => err.statusCode === 400 && err.code === "INVALID_API_KEY"
    );

    _setClientFactoryForTests(() => ({
      models: {
        async generateContent() {
          const err = new Error("RESOURCE_EXHAUSTED 429");
          err.status = 429;
          throw err;
        },
      },
    }));
    await assert.rejects(
      () => validateGeminiApiKey(FAKE_KEY),
      (err) => err.statusCode === 429 && err.code === "BYOK_QUOTA_EXCEEDED"
    );
  });

  it("UserService saves verified encrypted key, returns masked hint, and reverts on delete", async () => {
    let storedUpdate = null;
    _setClientFactoryForTests((key) => {
      assert.equal(key, FAKE_KEY);
      return {
        models: {
          async generateContent() {
            return { text: "ok" };
          },
        },
      };
    });

    User.findByIdAndUpdate = (_id, update) => {
      storedUpdate = update;
      return {
        select: () => ({
          lean: async () =>
            update.$unset
              ? { _id: "u1" }
              : {
                  aiConfig: {
                    gemini: {
                      keyHint: update.$set["aiConfig.gemini.keyHint"],
                      status: "active",
                      addedAt: update.$set["aiConfig.gemini.addedAt"],
                      lastValidatedAt: update.$set["aiConfig.gemini.lastValidatedAt"],
                    },
                  },
                },
        }),
      };
    };

    const saved = await UserService.saveAiKey("u1", FAKE_KEY);
    assert.equal(saved.mode, "byok");
    assert.equal(saved.hasCustomKey, true);
    assert.equal(saved.keyHint, "AIza••••9xQp");
    assert.equal(saved.limits.apexMessagesPerHour, 100);
    assert.ok(storedUpdate.$set["aiConfig.gemini.encryptedApiKey"].startsWith("enc:ai:v1:"));
    assert.equal(storedUpdate.$set["aiConfig.gemini.encryptedApiKey"].includes(FAKE_KEY), false);

    const removed = await UserService.deleteAiKey("u1");
    assert.equal(removed.mode, "platform");
    assert.equal(removed.hasCustomKey, false);
    assert.equal(removed.limits.apexMessagesPerHour, 20);

    User.findById = () => ({
      select: () => ({
        lean: async () => ({ aiConfig: { gemini: null } }),
      }),
    });
    const status = await UserService.getAiKeyStatus("u1");
    assert.equal(status.mode, "platform");
    assert.equal(await UserRepository.getAiKeyStatus("u1"), null);
  });
});

describe("Phase E — AiService BYOK resolution & no silent fallback to platform key", () => {
  const origUserFindById = User.findById;
  const origUserUpdate = User.findByIdAndUpdate;
  const origConvFindOne = ApexConversation.findOne;
  const origCfFindOne = CodeforcesProfile.findOne;
  const origGhFindOne = GithubData.findOne;

  afterEach(() => {
    User.findById = origUserFindById;
    User.findByIdAndUpdate = origUserUpdate;
    ApexConversation.findOne = origConvFindOne;
    CodeforcesProfile.findOne = origCfFindOne;
    GithubData.findOne = origGhFindOne;
    resetAiClientForTests();
  });

  it("uses decrypted user key on streamMessage and marks invalid on Google 401 without falling back", async () => {
    const encrypted = encryptUserAiKey(FAKE_KEY, "u-byok");
    let markedInvalid = false;
    let clientKeyUsed = null;

    User.findById = () => ({
      select: (sel) => ({
        lean: async () => {
          if (sel.includes("encryptedApiKey")) {
            return {
              aiConfig: {
                gemini: { encryptedApiKey: encrypted, status: "active", keyHint: "AIza••••9xQp" },
              },
            };
          }
          return { updatedAt: new Date(0) };
        },
      }),
    });
    User.findByIdAndUpdate = async (_id, update) => {
      if (update?.$set?.["aiConfig.gemini.status"] === "invalid") {
        markedInvalid = true;
      }
      return null;
    };
    CodeforcesProfile.findOne = () => ({
      select: () => ({
        lean: async () => ({ isVerified: true, lastSyncedAt: new Date(0), updatedAt: new Date(0) }),
      }),
    });
    GithubData.findOne = () => ({ select: () => ({ lean: async () => null }) });
    ApexConversation.findOne = async () => ({
      _id: "665f1234567890abcdef7777",
      title: "BYOK Test",
      messages: [],
      contextSnapshot: { compiledAt: new Date().toISOString(), codeforces: { handle: "demo" } },
      contextPromptBlock: "<user_telemetry>demo</user_telemetry>",
      rollingSummary: "",
      summarizedUpTo: 0,
      async save() {
        return this;
      },
    });

    _setClientFactoryForTests((apiKey) => {
      clientKeyUsed = apiKey;
      return {
        models: {
          async generateContentStream() {
            const err = new Error("API key not valid");
            err.status = 403;
            throw err;
          },
        },
      };
    });

    const events = [];
    await AiService.streamMessage({
      conversationId: "665f1234567890abcdef7777",
      userId: "u-byok",
      userMessage: "Hello with my key",
      onEvent: (evt) => events.push(evt),
    });

    assert.equal(clientKeyUsed, FAKE_KEY);
    assert.equal(markedInvalid, true);
    assert.ok(events.some((e) => String(e.error || "").includes("rejected by Google")));
  });

  it("blocks requests when saved BYOK key is already marked invalid", async () => {
    User.findById = () => ({
      select: () => ({
        lean: async () => ({
          aiConfig: {
            gemini: { encryptedApiKey: "enc:ai:v1:abc", status: "invalid", keyHint: "AIza••••9xQp" },
          },
        }),
      }),
    });

    await assert.rejects(
      () => AiService.resolveUserAiCredentials("u-bad"),
      (err) => err.statusCode === 400 && err.code === "BYOK_KEY_INVALID"
    );
  });
});
