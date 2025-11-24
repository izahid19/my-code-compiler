
"use client";

import React, { useRef } from "react";
import { LanguageSelector } from "./LanguageSelector";
import { ThemeToggle } from "./ThemeToggle";
import { Button } from "@/components/ui/button";
import { Play, Plus, Minus } from "lucide-react";
import { useCodeStore } from "@/lib/store";
import gsap from "gsap";

export function TopBar() {
  const { isRunning, setIsRunning, fontSize, setFontSize } = useCodeStore();
  const runButtonRef = useRef<HTMLButtonElement>(null);

  const handleRun = () => {
    if (isRunning) return;
    
    // Animate button
    gsap.to(runButtonRef.current, {
      scale: 0.95,
      duration: 0.1,
      yoyo: true,
      repeat: 1,
      onComplete: () => {
        setIsRunning(true);
        // Execution logic will be triggered by a useEffect or similar in the main layout or a dedicated runner hook
        // For now, we just set the state
      }
    });
  };

  const handleFontSizeChange = (increment: number) => {
    const newSize = Math.min(Math.max(fontSize + increment, 10), 30); // Limit between 10 and 30
    setFontSize(newSize);
  };

  return (
    <div className="flex items-center justify-between p-4 border-b bg-background">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-bold">Code Compiler</h1>
        <LanguageSelector />
        <div className="flex items-center gap-1 border rounded-md p-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => handleFontSizeChange(-1)}
            title="Decrease font size"
          >
            <Minus size={14} />
          </Button>
          <span className="text-xs w-4 text-center select-none">{fontSize}</span>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => handleFontSizeChange(1)}
            title="Increase font size"
          >
            <Plus size={14} />
          </Button>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <Button 
          ref={runButtonRef}
          onClick={handleRun} 
          disabled={isRunning}
          className="gap-2 bg-green-600 hover:bg-green-700 text-white"
        >
          <Play size={16} />
          {isRunning ? "Running..." : "Run Code"}
        </Button>
        <ThemeToggle />
      </div>
    </div>
  );
}
