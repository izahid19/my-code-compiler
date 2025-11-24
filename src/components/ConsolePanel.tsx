
"use client";

import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useCodeStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

export function ConsolePanel() {
  const { output, resetOutput } = useCodeStore();

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="flex items-center justify-between p-2 border-b">
        <h2 className="text-sm font-semibold px-2">Console</h2>
        <Button variant="ghost" size="sm" onClick={resetOutput} title="Clear Console">
          <Trash2 size={14} />
        </Button>
      </div>
      <Tabs defaultValue="output" className="flex-1 flex flex-col">
        <div className="px-2 border-b">
          <TabsList className="h-9">
            <TabsTrigger value="output" className="text-xs">Output</TabsTrigger>
            <TabsTrigger value="info" className="text-xs">Info</TabsTrigger>
          </TabsList>
        </div>
        
        <TabsContent value="output" className="flex-1 p-0 m-0 relative">
          <ScrollArea className="h-full w-full p-4 font-mono text-sm">
            {output.stdout || output.stderr ? (
              <>
                {output.stdout && <pre className="whitespace-pre-wrap">{output.stdout}</pre>}
                {output.stderr && <pre className="whitespace-pre-wrap text-red-500 mt-2">{output.stderr}</pre>}
                {output.stdout && !output.stderr && !output.stdout.includes("Program executed successfully") && (
                  <div className="mt-4 p-3 bg-green-500/10 border border-green-500/30 rounded-md">
                    <p className="text-green-600 dark:text-green-400 font-semibold text-center">
                      === Code Execution Successful ===
                    </p>
                  </div>
                )}
              </>
            ) : (
              <span className="text-muted-foreground italic">No output</span>
            )}
          </ScrollArea>
        </TabsContent>

        <TabsContent value="info" className="flex-1 p-0 m-0 relative">
          <div className="p-4 text-sm">
            <p><strong>Execution Time:</strong> {output.executionTime !== null ? `${output.executionTime}ms` : "N/A"}</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
