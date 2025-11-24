
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SUPPORTED_LANGUAGES, LanguageId } from './constants';

interface OutputState {
  stdout: string;
  stderr: string;
  executionTime: number | null;
}

interface CodeStore {
  language: LanguageId;
  code: string;
  codeByLanguage: Record<LanguageId, string>;
  fontSize: number;
  output: OutputState;
  isRunning: boolean;
  setLanguage: (lang: LanguageId) => void;
  setCode: (code: string) => void;
  setFontSize: (size: number) => void;
  setOutput: (output: Partial<OutputState>) => void;
  setIsRunning: (isRunning: boolean) => void;
  resetOutput: () => void;
}

export const useCodeStore = create<CodeStore>()(
  persist(
    (set) => ({
      language: 'javascript',
      code: SUPPORTED_LANGUAGES.find((l) => l.id === 'javascript')?.defaultCode || '',
      // Initialize codeByLanguage with default code for all languages
      codeByLanguage: SUPPORTED_LANGUAGES.reduce((acc, lang) => ({
        ...acc,
        [lang.id]: lang.defaultCode,
      }), {} as Record<LanguageId, string>),
      fontSize: 14,
      output: { stdout: '', stderr: '', executionTime: null },
      isRunning: false,
      setLanguage: (newLanguage) =>
        set((state) => {
          // Save current code to the old language slot
          const updatedCodeByLanguage = {
            ...state.codeByLanguage,
            [state.language]: state.code,
          };

          // Load code for the new language (or default if somehow missing)
          const newCode = updatedCodeByLanguage[newLanguage] || 
            SUPPORTED_LANGUAGES.find((l) => l.id === newLanguage)?.defaultCode || '';

          return {
            language: newLanguage,
            code: newCode,
            codeByLanguage: updatedCodeByLanguage,
          };
        }),
      setCode: (newCode) =>
        set((state) => ({
          code: newCode,
          // Update the stored code for the current language immediately
          codeByLanguage: {
            ...state.codeByLanguage,
            [state.language]: newCode,
          },
        })),
      setFontSize: (fontSize) => set({ fontSize }),
      setOutput: (newOutput) =>
        set((state) => ({
          output: { ...state.output, ...newOutput },
        })),
      setIsRunning: (isRunning) => set({ isRunning }),
      resetOutput: () => set({ output: { stdout: '', stderr: '', executionTime: null } }),
    }),
    {
      name: 'code-compiler-storage', // localStorage key
      partialize: (state) => ({
        language: state.language,
        code: state.code,
        codeByLanguage: state.codeByLanguage,
        fontSize: state.fontSize,
      }),
    }
  )
);
