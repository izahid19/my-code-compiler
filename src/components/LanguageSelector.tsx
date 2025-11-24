
"use client";

import * as React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCodeStore } from "@/lib/store";
import { SUPPORTED_LANGUAGES, LanguageId } from "@/lib/constants";

export function LanguageSelector() {
  const { language, setLanguage } = useCodeStore();

  return (
    <Select value={language} onValueChange={(val) => setLanguage(val as LanguageId)}>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Select Language" />
      </SelectTrigger>
      <SelectContent>
        {SUPPORTED_LANGUAGES.map((lang) => (
          <SelectItem key={lang.id} value={lang.id}>
            {lang.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
