import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import {
  cfGetProfile,
  cfGetRatingHistory,
  cfGetSubmissions,
  cfGetDashboardSummary,
  cfInitiateConnection,
  cfVerifyConnection,
  cfRefreshData,
  cfDisconnect,
} from "../services/codeforcesService";

const POLL_INTERVAL_MS = 3000;
const MAX_POLL_ATTEMPTS = 15;

/**
 * Master hook for Codeforces data.
 * @param {boolean} dashboardOnly  - If true, only fetches summary (for dashboard widget).
 */
export const useCodeforces = (dashboardOnly = false) => {
  const { refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [ratingHistory, setRatingHistory] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [dashboardSummary, setDashboardSummary] = useState(null);

  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState(null);

  // Connection flow state
  const [verificationCode, setVerificationCode] = useState(null);
  const [pendingHandle, setPendingHandle] = useState(null);
  const [connectLoading, setConnectLoading] = useState(false);
  const [connectError, setConnectError] = useState(null);

  const pollTimerRef = useRef(null);
  const pollAttemptsRef = useRef(0);
  const isMountedRef = useRef(true);

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current) {
      clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
    pollAttemptsRef.current = 0;
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      stopPolling();
    };
  }, [stopPolling]);

  const fetchAll = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
    }
    setError(null);
    try {
      if (dashboardOnly) {
        const { data } = await cfGetDashboardSummary();
        if (!isMountedRef.current) return null;
        setDashboardSummary(data.data);
        return data.data;
      }
      const [profileRes, ratingRes, submissionsRes] = await Promise.all([
        cfGetProfile(),
        cfGetRatingHistory(),
        cfGetSubmissions(50),
      ]);
      if (!isMountedRef.current) return null;
      setProfile(profileRes.data.data);
      setRatingHistory(ratingRes.data.data || []);
      setSubmissions(submissionsRes.data.data || []);
      return profileRes.data.data;
    } catch (err) {
      if (isMountedRef.current) {
        setError(err.response?.data?.message || "Failed to load Codeforces data");
      }
      return null;
    } finally {
      if (!silent && isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [dashboardOnly]);

  const scheduleSyncPoll = useCallback(() => {
    stopPolling();
    setSyncing(true);

    const tick = async () => {
      if (!isMountedRef.current) return;
      pollAttemptsRef.current += 1;
      const result = await fetchAll({ silent: true });
      const status = dashboardOnly ? result?.syncStatus : result?.profile?.syncStatus;

      if (status === "syncing" && pollAttemptsRef.current < MAX_POLL_ATTEMPTS && isMountedRef.current) {
        pollTimerRef.current = setTimeout(tick, POLL_INTERVAL_MS);
      } else {
        stopPolling();
        if (isMountedRef.current) {
          setSyncing(false);
        }
      }
    };

    pollTimerRef.current = setTimeout(tick, POLL_INTERVAL_MS);
  }, [dashboardOnly, fetchAll, stopPolling]);

  useEffect(() => {
    fetchAll().then((result) => {
      const status = dashboardOnly ? result?.syncStatus : result?.profile?.syncStatus;
      if (status === "syncing" && isMountedRef.current) {
        scheduleSyncPoll();
      }
    });
  }, [dashboardOnly, fetchAll, scheduleSyncPoll]);

  const effectivePendingHandle = pendingHandle || profile?.handle || null;

  /** Step 1: initiate verification */
  const initiateConnect = async (handle) => {
    setConnectLoading(true);
    setConnectError(null);
    try {
      const { data } = await cfInitiateConnection(handle);
      setVerificationCode(data.data.verificationCode);
      setPendingHandle(data.data.handle || handle);
      return data.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Connection failed";
      setConnectError(msg);
      throw new Error(msg);
    } finally {
      setConnectLoading(false);
    }
  };

  /** Step 2: verify surname */
  const verifyConnect = async () => {
    if (!effectivePendingHandle) {
      const msg = "No pending Codeforces handle to verify. Please enter your handle first.";
      setConnectError(msg);
      throw new Error(msg);
    }
    setConnectLoading(true);
    setConnectError(null);
    try {
      const { data } = await cfVerifyConnection(effectivePendingHandle);
      setVerificationCode(null);
      setPendingHandle(null);
      await fetchAll();
      refreshUser().catch(() => {});
      scheduleSyncPoll();
      return data.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Verification failed";
      setConnectError(msg);
      throw new Error(msg);
    } finally {
      setConnectLoading(false);
    }
  };

  /** Manual refresh */
  const refresh = async () => {
    setSyncing(true);
    setError(null);
    try {
      await cfRefreshData();
      scheduleSyncPoll();
    } catch (err) {
      setError(err.response?.data?.message || "Refresh failed");
      setSyncing(false);
    }
  };

  /** Disconnect */
  const disconnect = async () => {
    stopPolling();
    setSyncing(false);
    try {
      await cfDisconnect();
      setProfile(null);
      setRatingHistory([]);
      setSubmissions([]);
      setDashboardSummary(null);
      setVerificationCode(null);
      setPendingHandle(null);
      refreshUser().catch(() => {});
    } catch (err) {
      setError(err.response?.data?.message || "Disconnect failed");
    }
  };

  const isConnected = dashboardOnly
    ? dashboardSummary?.connected
    : profile?.connected;

  const isPending = Boolean(profile?.pendingVerification);

  return {
    // Data
    profile: profile?.profile || null,
    ratingHistory,
    submissions,
    dashboardSummary,

    // Status
    isConnected,
    isPending,
    loading,
    syncing,
    error,
    clearError: () => setError(null),

    // Connection flow
    verificationCode: verificationCode || profile?.verificationCode,
    pendingHandle: effectivePendingHandle,
    connectLoading,
    connectError,

    // Actions
    initiateConnect,
    verifyConnect,
    refresh,
    disconnect,
    refetch: fetchAll,
  };
};
