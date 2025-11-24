
"use client";

import React, { useEffect, useRef } from "react";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { TopBar } from "./TopBar";
import { CodeEditor } from "./CodeEditor";
import { ConsolePanel } from "./ConsolePanel";
import { Footer } from "./Footer";
import { useCodeStore } from "@/lib/store";
import { executeCode } from "@/lib/runCode";
import gsap from "gsap";
import { GripVertical } from "lucide-react";

export function Layout() {
  const { isRunning, language, code, setOutput, setIsRunning } = useCodeStore();
  const consoleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const run = async () => {
      if (isRunning) {
        // Animate console panel to indicate activity
        if (consoleRef.current) {
            gsap.to(consoleRef.current, { opacity: 0.7, duration: 0.2, yoyo: true, repeat: 3 });
        }

        const result = await executeCode(language, code);
        setOutput(result);
        setIsRunning(false);
        
        // Animate completion
        if (consoleRef.current) {
            gsap.to(consoleRef.current, { opacity: 1, duration: 0.2 });
        }
      }
    };
    run();
  }, [isRunning, language, code, setOutput, setIsRunning]);

  return (
    <div className="h-screen w-screen flex flex-col bg-background text-foreground overflow-hidden">
      <TopBar />
      <div className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal">
          <ResizablePanel defaultSize={60} minSize={30}>
            <CodeEditor />
          </ResizablePanel>
          <ResizableHandle className="w-3 bg-muted transition-colors hover:bg-primary/20 flex items-center justify-center">
            <div className="z-10 flex h-8 w-4 items-center justify-center rounded-sm border bg-background shadow-sm">
              <GripVertical className="h-4 w-4 text-muted-foreground" />
            </div>
          </ResizableHandle>
          <ResizablePanel defaultSize={40} minSize={20}>
            <div ref={consoleRef} className="h-full w-full">
                <ConsolePanel />
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
      <Footer />
    </div>
  );
}
