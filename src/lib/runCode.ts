
import { LanguageId } from "./constants";
import { runJavascript, RuntimeOutput } from "./runtimes/javascript";
import { runPython } from "./runtimes/python";
import { runCpp, runC } from "./runtimes/cpp";
import { runJava } from "./runtimes/java";

export const executeCode = async (language: LanguageId, code: string): Promise<RuntimeOutput> => {
  switch (language) {
    case "javascript":
      return await runJavascript(code);
    case "python":
      return await runPython(code);
    case "cpp":
      return await runCpp(code);
    case "c":
      return await runC(code);
    case "java":
      return await runJava(code);
    default:
      return {
        stdout: "",
        stderr: "Unsupported language",
        executionTime: 0,
      };
  }
};
