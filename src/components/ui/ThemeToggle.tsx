"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";

export function ThemeToggle() {
  const { resolvedTheme, mounted, toggleTheme } = useTheme();

  const isDark = mounted && resolvedTheme === "dark";
  const actionLabel = isDark
    ? "Cambiar a tema claro"
    : "Cambiar a tema oscuro";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={actionLabel}
      title={actionLabel}
      className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-xl border border-border-subtle bg-surface text-main transition-colors hover:border-border-strong hover:bg-subtle cursor-pointer"
    >
      {mounted ? (
        isDark ? (
          <Sun className="h-4 w-4 text-amber-300" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4 text-[#1B4965]" aria-hidden="true" />
        )
      ) : (
        <span className="h-4 w-4 rounded-full bg-complement/50" aria-hidden="true" />
      )}
      <span className="visually-hidden">{actionLabel}</span>
    </button>
  );
}
