
import { RuntimeOutput } from "./javascript";

// Simple Java interpreter for basic programs
const executeSimpleJava = (code: string): string => {
  try {
    // Extract the main method content
    const mainMatch = code.match(/public\s+static\s+void\s+main\s*\([^)]*\)\s*\{([\s\S]*)\}/);
    if (!mainMatch) {
      return "Error: No main method found";
    }

    const mainBody = mainMatch[1];
    let output = "";

    // Create a simple execution context
    const context: any = {};
    
    // Split into statements
    const statements = mainBody.split(';').map(s => s.trim()).filter(s => s.length > 0);
    
    for (const stmt of statements) {
      // Handle variable declarations with arrays
      if (stmt.match(/int\s*\[\s*\]\s+(\w+)\s*=\s*\{([^}]+)\}/)) {
        const match = stmt.match(/int\s*\[\s*\]\s+(\w+)\s*=\s*\{([^}]+)\}/);
        if (match) {
          const varName = match[1];
          const values = match[2].split(',').map(v => parseInt(v.trim()));
          context[varName] = values;
        }
      }
      // Handle simple int variable declarations
      else if (stmt.match(/int\s+(\w+)\s*=\s*(.+)/)) {
        const match = stmt.match(/int\s+(\w+)\s*=\s*(.+)/);
        if (match) {
          const varName = match[1];
          const value = match[2].trim();
          context[varName] = parseInt(value);
        }
      }
      // Handle for-each loops
      else if (stmt.match(/for\s*\(\s*int\s+(\w+)\s*:\s*(\w+)\s*\)\s*(.+)/)) {
        const match = stmt.match(/for\s*\(\s*int\s+(\w+)\s*:\s*(\w+)\s*\)\s*(.+)/);
        if (match) {
          const loopVar = match[1];
          const arrayName = match[2];
          const loopBody = match[3].trim();
          
          if (context[arrayName]) {
            for (const item of context[arrayName]) {
              context[loopVar] = item;
              // Execute loop body
              if (loopBody.match(/(\w+)\s*\+=\s*(\w+)/)) {
                const bodyMatch = loopBody.match(/(\w+)\s*\+=\s*(\w+)/);
                if (bodyMatch) {
                  const target = bodyMatch[1];
                  const source = bodyMatch[2];
                  context[target] = (context[target] || 0) + context[source];
                }
              }
            }
          }
        }
      }
      // Handle System.out.println with variables
      else if (stmt.match(/System\.out\.println\s*\(([^)]+)\)/)) {
        const match = stmt.match(/System\.out\.println\s*\(([^)]+)\)/);
        if (match) {
          const arg = match[1].trim();
          
          // Check if it's a string literal
          if (arg.startsWith('"') && arg.endsWith('"')) {
            output += arg.slice(1, -1) + "\n";
          }
          // Check if it's a variable
          else if (context.hasOwnProperty(arg)) {
            output += context[arg] + "\n";
          }
          // Try to evaluate as expression
          else {
            try {
              // Simple expression evaluation
              const result = eval(arg.replace(/(\w+)/g, (match) => {
                return context.hasOwnProperty(match) ? context[match] : match;
              }));
              output += result + "\n";
            } catch {
              output += arg + "\n";
            }
          }
        }
      }
    }

    return output || "Program executed successfully (no output)";
  } catch (error: any) {
    return "Execution error: " + error.message;
  }
};

export const runJava = async (code: string): Promise<RuntimeOutput> => {
  const startTime = performance.now();
  let stdout = "";
  let stderr = "";

  try {
    // Execute the simple Java interpreter
    stdout = executeSimpleJava(code);
  } catch (err: any) {
    stderr = err.toString();
  }

  const endTime = performance.now();
  return {
    stdout,
    stderr,
    executionTime: endTime - startTime,
  };
};
