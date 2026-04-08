import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useMemo } from "react";

export function useAuth() {
  const { identity, login, clear, loginStatus, isInitializing, isLoggingIn } =
    useInternetIdentity();

  const principalId = useMemo(() => {
    if (!identity) return null;
    return identity.getPrincipal().toText();
  }, [identity]);

  const isAuthenticated = useMemo(() => {
    if (!identity) return false;
    return !identity.getPrincipal().isAnonymous();
  }, [identity]);

  const shortPrincipalId = useMemo(() => {
    if (!principalId) return null;
    if (principalId.length <= 20) return principalId;
    return `${principalId.slice(0, 10)}...${principalId.slice(-6)}`;
  }, [principalId]);

  return {
    identity,
    principalId,
    shortPrincipalId,
    isAuthenticated,
    isInitializing,
    isLoggingIn,
    loginStatus,
    login,
    logout: clear,
  };
}
