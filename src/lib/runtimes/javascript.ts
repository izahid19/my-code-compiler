
export interface RuntimeOutput {
  stdout: string;
  stderr: string;
  executionTime: number;
}

export const runJavascript = (code: string): Promise<RuntimeOutput> => {
  return new Promise((resolve) => {
    const startTime = performance.now();
    let stdout = "";
    let stderr = "";

    const workerCode = `
      const originalConsoleLog = console.log;
      const originalConsoleError = console.error;
      
      console.log = (...args) => {
        postMessage({ type: 'stdout', data: args.join(' ') + '\\n' });
      };
      
      console.error = (...args) => {
        postMessage({ type: 'stderr', data: args.join(' ') + '\\n' });
      };

      try {
        ${code}
      } catch (err) {
        console.error(err.toString());
      }
    `;

    const blob = new Blob([workerCode], { type: "application/javascript" });
    const worker = new Worker(URL.createObjectURL(blob));

    worker.onmessage = (e) => {
      if (e.data.type === 'stdout') {
        stdout += e.data.data;
      } else if (e.data.type === 'stderr') {
        stderr += e.data.data;
      }
    };

    worker.onerror = (e) => {
      stderr += `Runtime Error: ${e.message}\n`;
    };

    // Set a timeout to kill infinite loops
    setTimeout(() => {
      worker.terminate();
      const endTime = performance.now();
      resolve({
        stdout,
        stderr: stderr + (performance.now() - startTime > 5000 ? "\nExecution timed out." : ""),
        executionTime: endTime - startTime
      });
    }, 1000); // 1 second timeout for now, can be increased
    
    // We need a way to know when execution finishes if it's async, but for simple scripts
    // we just wait for the timeout or assume it runs synchronously.
    // For a better approach, we could wrap the user code in an async function and await it,
    // then post a 'done' message.
  });
};
