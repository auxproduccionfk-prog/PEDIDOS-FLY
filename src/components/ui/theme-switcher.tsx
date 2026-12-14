"use client";

import { useState } from "react";
import { Segmented } from "./chips";

export type ThemeChoice = "system" | "light" | "dark";

/** Selector de tema (Sistema / Claro / Oscuro). Guarda la elección en la cookie `theme` por un año. */
export function ThemeSwitcher({ initial = "system" }: { initial?: ThemeChoice }) {
  const [value, setValue] = useState<ThemeChoice>(initial);

  function apply(v: string) {
    const choice = v as ThemeChoice;
    setValue(choice);
    const root = document.documentElement;
    if (choice === "system") {
      root.removeAttribute("data-theme");
      document.cookie = "theme=; path=/; max-age=0; samesite=lax";
    } else {
      root.setAttribute("data-theme", choice);
      document.cookie = `theme=${choice}; path=/; max-age=31536000; samesite=lax`;
    }
  }

  return (
    <Segmented
      label="Tema"
      value={value}
      onChange={apply}
      options={[
        { value: "system", label: "Sistema", icon: "brightness_auto" },
        { value: "light", label: "Claro", icon: "light_mode" },
        { value: "dark", label: "Oscuro", icon: "dark_mode" },
      ]}
    />
  );
}
