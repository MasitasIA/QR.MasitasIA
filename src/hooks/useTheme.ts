"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";

export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

const STORAGE_KEY = "color-scheme";
const THEME_CHANGE_EVENT = "masitasqr:theme-change";

interface ThemeSnapshot {
  preference: ThemePreference;
  systemTheme: ResolvedTheme;
  mounted: boolean;
}

const SERVER_SNAPSHOT: ThemeSnapshot = {
  preference: "system",
  systemTheme: "light",
  mounted: false,
};

let cachedSnapshot: ThemeSnapshot | null = null;

function computeClientSnapshot(): ThemeSnapshot {
  let preference: ThemePreference = "system";
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") {
      preference = stored;
    }
  } catch {
    // Ignore storage block
  }

  const systemTheme: ResolvedTheme = window.matchMedia(
    "(prefers-color-scheme: dark)"
  ).matches
    ? "dark"
    : "light";

  if (
    cachedSnapshot &&
    cachedSnapshot.preference === preference &&
    cachedSnapshot.systemTheme === systemTheme &&
    cachedSnapshot.mounted
  ) {
    return cachedSnapshot;
  }

  cachedSnapshot = {
    preference,
    systemTheme,
    mounted: true,
  };
  return cachedSnapshot;
}

function getServerSnapshot(): ThemeSnapshot {
  return SERVER_SNAPSHOT;
}

function subscribeTheme(onStoreChange: () => void): () => void {
  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      onStoreChange();
    }
  };

  mediaQuery.addEventListener("change", onStoreChange);
  window.addEventListener("storage", handleStorage);
  window.addEventListener(THEME_CHANGE_EVENT, onStoreChange);

  return () => {
    mediaQuery.removeEventListener("change", onStoreChange);
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(THEME_CHANGE_EVENT, onStoreChange);
  };
}

function applyColorSchemeToDocument(preference: ThemePreference) {
  if (typeof document === "undefined") return;
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="color-scheme"]'
  );
  const metaValue = preference === "system" ? "light dark" : preference;
  if (meta) {
    meta.content = metaValue;
  }
  document.documentElement.dataset.theme = preference;
}

export function useTheme() {
  const snapshot = useSyncExternalStore(
    subscribeTheme,
    computeClientSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    applyColorSchemeToDocument(snapshot.preference);
  }, [snapshot.preference]);

  const resolvedTheme: ResolvedTheme =
    snapshot.preference === "system"
      ? snapshot.systemTheme
      : snapshot.preference;

  const setPreference = useCallback((next: ThemePreference) => {
    applyColorSchemeToDocument(next);
    try {
      if (next === "system") {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, next);
      }
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }, []);

  const toggleTheme = useCallback(() => {
    const currentSys: ResolvedTheme = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches
      ? "dark"
      : "light";
    const currentRendered =
      snapshot.preference === "system" ? currentSys : snapshot.preference;
    const target: ResolvedTheme =
      currentRendered === "dark" ? "light" : "dark";

    if (target === currentSys) {
      setPreference("system");
    } else {
      setPreference(target);
    }
  }, [snapshot.preference, setPreference]);

  return {
    preference: snapshot.preference,
    resolvedTheme,
    systemTheme: snapshot.systemTheme,
    mounted: snapshot.mounted,
    setPreference,
    toggleTheme,
  };
}
