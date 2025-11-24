"use client";

import React, { useEffect, useState } from "react";
import Editor, { useMonaco } from "@monaco-editor/react";
import { useTheme } from "next-themes";
import { useCodeStore } from "@/lib/store";

export function CodeEditor() {
  const { language, code, setCode, fontSize } = useCodeStore();
  const { theme, resolvedTheme } = useTheme();
  const monaco = useMonaco();
  const [mounted, setMounted] = useState(false);
  const [editorTheme, setEditorTheme] = useState<string | null>(null);

  // Ensure client-side mount before rendering (next-themes works only in the browser)
  useEffect(() => setMounted(true), []);

  // Define custom Monaco themes once the monaco instance is available
  useEffect(() => {
    if (!monaco) return;
    const define = (name: string, background: string, base: "vs" | "vs-dark" = "vs") => {
      monaco.editor.defineTheme(name, {
        base,
        inherit: true,
        rules: [],
        colors: { "editor.background": background },
      });
    };
    define("custom-light", "#F9F8F6", "vs");
    define("ocean", "#E8F4F8", "vs");
    define("rose", "#FDF5F5", "vs");
    define("lavender", "#F5F3FF", "vs");
    define("midnight", "#1a1d3d", "vs-dark");
    define("forest", "#1a2e1a", "vs-dark");
    define("sunset", "#2e1f1a", "vs-dark");
  }, [monaco]);

  // Resolve the actual theme name used by Monaco
  const resolveTheme = (): string => {
    const current = theme === "system" ? resolvedTheme : theme;
    switch (current) {
      case "dark":
        return "vs-dark";
      case "light":
        return "custom-light";
      case "ocean":
        return "ocean";
      case "rose":
        return "rose";
      case "lavender":
        return "lavender";
      case "midnight":
        return "midnight";
      case "forest":
        return "forest";
      case "sunset":
        return "sunset";
      default:
        return "vs-dark";
    }
  };

  // Update editor theme whenever the theme changes or monaco becomes available
  useEffect(() => {
    const newTheme = resolveTheme();
    setEditorTheme(newTheme);
    if (monaco) {
      monaco.editor.setTheme(newTheme);
    }
  }, [theme, resolvedTheme, monaco]);

  const handleEditorChange = (value: string | undefined) => {
    setCode(value ?? "");
  };

  // Show a loading placeholder until everything is ready
  if (!mounted || !editorTheme) {
    return (
      <div className="h-full w-full overflow-hidden pt-2 bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Loading editor…</div>
      </div>
    );
  }

  return (
    <div className="h-full w-full overflow-hidden pt-2 bg-background">
      <Editor
        key={editorTheme}
        height="100%"
        language={language === "c" || language === "cpp" ? "cpp" : language}
        value={code}
        theme={editorTheme}
        onChange={handleEditorChange}
        options={{
          minimap: { enabled: false },
          fontSize: fontSize,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          padding: { top: 10 },
        }}
      />
    </div>
  );
}
