
import { RuntimeOutput } from "./javascript";

let pyodideInstance: any = null;

declare global {
  interface Window {
    loadPyodide: any;
  }
}

const loadPyodideScript = () => {
  return new Promise<void>((resolve, reject) => {
    if (window.loadPyodide) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/pyodide/v0.23.4/full/pyodide.js";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Pyodide"));
    document.head.appendChild(script);
  });
};

export const runPython = async (code: string): Promise<RuntimeOutput> => {
  const startTime = performance.now();
  let stdout = "";
  let stderr = "";

  try {
    if (!pyodideInstance) {
      await loadPyodideScript();
      pyodideInstance = await window.loadPyodide({
        stdout: (text: string) => { stdout += text + "\n"; },
        stderr: (text: string) => { stderr += text + "\n"; },
      });
    } else {
        // Reset stdout/stderr handlers if needed, or just rely on the fact that we capture them
        // Pyodide doesn't easily allow resetting handlers after init, but we can redirect sys.stdout
        pyodideInstance.setStdout({ batched: (text: string) => { stdout += text + "\n"; } });
        pyodideInstance.setStderr({ batched: (text: string) => { stderr += text + "\n"; } });
    }

    await pyodideInstance.runPythonAsync(code);

  } catch (err: any) {
    stderr += err.toString();
  }

  const endTime = performance.now();
  return {
    stdout,
    stderr,
    executionTime: endTime - startTime,
  };
};
