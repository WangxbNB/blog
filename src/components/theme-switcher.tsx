"use client";

import { useEffect, useRef } from "react";

type Theme = {
  id: string;
  label: string;
};

const STORAGE_KEY = "blog-theme";
const MODE_STORAGE_KEY = "blog-mode";

const themes: Theme[] = [
  { id: "sand", label: "米白" },
  { id: "ocean", label: "海蓝" },
  { id: "forest", label: "森林" },
  { id: "graphite", label: "石墨" },
];

function applyTheme(themeId: string) {
  document.documentElement.dataset.theme = themeId;
  localStorage.setItem(STORAGE_KEY, themeId);
}

export function ThemeSwitcher() {
  const themeRef = useRef<HTMLSelectElement>(null);
  const modeRef = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    const valid = themes.some((item) => item.id === saved);
    const nextTheme = valid && saved ? saved : "sand";

    applyTheme(nextTheme);
    if (themeRef.current) {
      themeRef.current.value = nextTheme;
    }

    const savedMode = localStorage.getItem(MODE_STORAGE_KEY);
    const nextMode = savedMode === "light" || savedMode === "dark" || savedMode === "system" ? savedMode : "system";
    document.documentElement.dataset.mode = nextMode;
    if (modeRef.current) {
      modeRef.current.value = nextMode;
    }
  }, []);

  function onThemeChange(next: string) {
    applyTheme(next);
  }

  function onRandomTheme() {
    const current = themeRef.current?.value || "sand";
    const options = themes.filter((item) => item.id !== current);
    const pick = options[Math.floor(Math.random() * options.length)] || themes[0];
    onThemeChange(pick.id);
    if (themeRef.current) {
      themeRef.current.value = pick.id;
    }
  }

  function onModeChange(nextMode: "light" | "dark" | "system") {
    document.documentElement.dataset.mode = nextMode;
    localStorage.setItem(MODE_STORAGE_KEY, nextMode);
  }

  return (
    <div className="flex items-center gap-2 text-xs md:text-sm">
      <label htmlFor="theme-picker" className="text-zinc-600">
        主题
      </label>
      <select
        ref={themeRef}
        id="theme-picker"
        defaultValue="sand"
        onChange={(event) => onThemeChange(event.target.value)}
        className="rounded-md border border-zinc-300 bg-white px-2 py-1"
      >
        {themes.map((item) => (
          <option key={item.id} value={item.id}>
            {item.label}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={onRandomTheme}
        className="rounded-md border border-zinc-300 bg-white px-2 py-1 hover:bg-zinc-50"
      >
        随机
      </button>
      <select
        ref={modeRef}
        defaultValue="system"
        onChange={(event) => onModeChange(event.target.value as "light" | "dark" | "system")}
        className="rounded-md border border-zinc-300 bg-white px-2 py-1"
      >
        <option value="system">跟随系统</option>
        <option value="light">浅色</option>
        <option value="dark">黑色</option>
      </select>
    </div>
  );
}
