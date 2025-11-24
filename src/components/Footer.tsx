"use client";

import React from "react";
import { Github, Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center justify-center gap-2 py-3 px-4 text-sm text-muted-foreground">
        <span className="flex items-center gap-1">
          Built with <Heart className="h-4 w-4 text-red-500 fill-red-500 animate-pulse" /> by
        </span>
        <a
          href="https://github.com/izahid19"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 font-medium text-foreground hover:text-primary transition-colors"
        >
          <Github className="h-4 w-4" />
          <span>izahid19</span>
        </a>
      </div>
    </footer>
  );
}
