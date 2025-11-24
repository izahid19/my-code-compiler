
import { RuntimeOutput } from "./javascript";

// Simple C++ interpreter for basic programs
const executeSimpleCpp = (code: string): string => {
  try {
    // Extract the main function content
    const mainMatch = code.match(/int\s+main\s*\([^)]*\)\s*\{([\s\S]*)\}/);
    if (!mainMatch) {
      return "Error: No main function found";
    }

    let mainBody = mainMatch[1];
    let output = "";

    // Create a simple execution context
    const context: any = {};
    
    // Remove includes and using statements
    mainBody = mainBody.replace(/#include\s*<[^>]+>/g, '');
    mainBody = mainBody.replace(/using\s+namespace\s+std\s*;/g, '');
    mainBody = mainBody.trim();
    
    // Parse and execute the code
    let pos = 0;
    
    while (pos < mainBody.length) {
      // Skip whitespace
      while (pos < mainBody.length && /\s/.test(mainBody[pos])) pos++;
      if (pos >= mainBody.length) break;
      
      // Check for array declaration: int arr[]={...}
      const arrDeclMatch = mainBody.substring(pos).match(/^int\s+(\w+)\s*\[\s*\]\s*=\s*\{([^}]+)\}/);
      if (arrDeclMatch) {
        const varName = arrDeclMatch[1];
        const values = arrDeclMatch[2].split(',').map(v => parseInt(v.trim()));
        context[varName] = values;
        pos += arrDeclMatch[0].length;
        // Skip comma if present
        while (pos < mainBody.length && /[\s,]/.test(mainBody[pos])) pos++;
        continue;
      }
      
      // Check for int variable declaration: int sum=0
      const intDeclMatch = mainBody.substring(pos).match(/^int\s+(\w+)\s*=\s*([^,;]+)/);
      if (intDeclMatch) {
        const varName = intDeclMatch[1];
        const value = intDeclMatch[2].trim();
        
        // Check if it's an array access
        if (value.match(/(\w+)\[(\d+)\]/)) {
          const arrMatch = value.match(/(\w+)\[(\d+)\]/);
          if (arrMatch && context[arrMatch[1]]) {
            context[varName] = context[arrMatch[1]][parseInt(arrMatch[2])];
          }
        } else {
          context[varName] = parseInt(value) || 0;
        }
        
        pos += intDeclMatch[0].length;
        // Skip comma if present
        while (pos < mainBody.length && /[\s,]/.test(mainBody[pos])) pos++;
        continue;
      }
      
      // Check for variable declaration without 'int' (comma-separated): max=arr[0]
      const varDeclMatch = mainBody.substring(pos).match(/^(\w+)\s*=\s*([^,;]+)/);
      if (varDeclMatch) {
        const varName = varDeclMatch[1];
        const value = varDeclMatch[2].trim();
        
        // Check if it's an array access
        if (value.match(/(\w+)\[(\d+)\]/)) {
          const arrMatch = value.match(/(\w+)\[(\d+)\]/);
          if (arrMatch && context[arrMatch[1]]) {
            context[varName] = context[arrMatch[1]][parseInt(arrMatch[2])];
          }
        } else {
          context[varName] = parseInt(value) || 0;
        }
        
        pos += varDeclMatch[0].length;
        // Skip comma or semicolon if present
        while (pos < mainBody.length && /[\s,;]/.test(mainBody[pos])) pos++;
        continue;
      }
      
      // Check for range-based for loop: for(int x:arr)
      const rangeForMatch = mainBody.substring(pos).match(/^for\s*\(\s*int\s+(\w+)\s*:\s*(\w+)\s*\)/);
      if (rangeForMatch) {
        const loopVar = rangeForMatch[1];
        const arrayName = rangeForMatch[2];
        pos += rangeForMatch[0].length;
        
        // Find loop body (could be single statement or block)
        while (pos < mainBody.length && /\s/.test(mainBody[pos])) pos++;
        
        let loopBody = "";
        if (mainBody[pos] === '{') {
          // Block body
          let braceCount = 1;
          pos++;
          let bodyStart = pos;
          while (pos < mainBody.length && braceCount > 0) {
            if (mainBody[pos] === '{') braceCount++;
            if (mainBody[pos] === '}') braceCount--;
            if (braceCount > 0) pos++;
          }
          loopBody = mainBody.substring(bodyStart, pos);
          pos++; // skip closing brace
        } else {
          // Single statement
          let bodyStart = pos;
          while (pos < mainBody.length && mainBody[pos] !== ';') pos++;
          loopBody = mainBody.substring(bodyStart, pos);
          if (mainBody[pos] === ';') pos++;
        }
        
        // Execute loop
        if (context[arrayName]) {
          for (const item of context[arrayName]) {
            context[loopVar] = item;
            
            // Execute loop body: sum+=x
            const addMatch = loopBody.match(/(\w+)\s*\+=\s*(\w+)/);
            if (addMatch) {
              const target = addMatch[1];
              const source = addMatch[2];
              context[target] = (context[target] || 0) + context[source];
            }
          }
        }
        continue;
      }
      
      // Check for traditional for loop: for(int i=0;i<4;i++)
      const tradForMatch = mainBody.substring(pos).match(/^for\s*\(\s*int\s+(\w+)\s*=\s*(\d+)\s*;\s*(\w+)\s*<\s*(\d+)\s*;\s*(\w+)\+\+\s*\)/);
      if (tradForMatch) {
        const loopVar = tradForMatch[1];
        const start = parseInt(tradForMatch[2]);
        const end = parseInt(tradForMatch[4]);
        pos += tradForMatch[0].length;
        
        // Find loop body
        while (pos < mainBody.length && /\s/.test(mainBody[pos])) pos++;
        
        let loopBody = "";
        if (mainBody[pos] === '{') {
          // Block body
          let braceCount = 1;
          pos++;
          let bodyStart = pos;
          while (pos < mainBody.length && braceCount > 0) {
            if (mainBody[pos] === '{') braceCount++;
            if (mainBody[pos] === '}') braceCount--;
            if (braceCount > 0) pos++;
          }
          loopBody = mainBody.substring(bodyStart, pos);
          pos++; // skip closing brace
        } else {
          // Single statement
          let bodyStart = pos;
          while (pos < mainBody.length && mainBody[pos] !== ';') pos++;
          loopBody = mainBody.substring(bodyStart, pos);
          if (mainBody[pos] === ';') pos++;
        }
        
        // Execute loop
        for (let i = start; i < end; i++) {
          context[loopVar] = i;
          
          // Parse and execute loop body
          let bodyPos = 0;
          while (bodyPos < loopBody.length) {
            // Skip whitespace
            while (bodyPos < loopBody.length && /\s/.test(loopBody[bodyPos])) bodyPos++;
            if (bodyPos >= loopBody.length) break;
            
            // Handle if statement: if(arr[i]>max){max=arr[i];}
            const ifMatch = loopBody.substring(bodyPos).match(/^if\s*\((\w+)\[(\w+)\]\s*>\s*(\w+)\)/);
            if (ifMatch) {
              const arrayName = ifMatch[1];
              const indexVar = ifMatch[2];
              const compareVar = ifMatch[3];
              bodyPos += ifMatch[0].length;
              
              // Skip whitespace
              while (bodyPos < loopBody.length && /\s/.test(loopBody[bodyPos])) bodyPos++;
              
              // Get the if body
              let ifBody = "";
              if (loopBody[bodyPos] === '{') {
                let braceCount = 1;
                bodyPos++;
                let ifBodyStart = bodyPos;
                while (bodyPos < loopBody.length && braceCount > 0) {
                  if (loopBody[bodyPos] === '{') braceCount++;
                  if (loopBody[bodyPos] === '}') braceCount--;
                  if (braceCount > 0) bodyPos++;
                }
                ifBody = loopBody.substring(ifBodyStart, bodyPos);
                bodyPos++; // skip closing brace
              } else {
                // Single statement
                let ifBodyStart = bodyPos;
                while (bodyPos < loopBody.length && loopBody[bodyPos] !== ';') bodyPos++;
                ifBody = loopBody.substring(ifBodyStart, bodyPos);
                if (loopBody[bodyPos] === ';') bodyPos++;
              }
              
              // Execute if condition
              if (context[arrayName] && context[indexVar] !== undefined) {
                if (context[arrayName][context[indexVar]] > context[compareVar]) {
                  // Execute if body: max=arr[i]
                  const assignMatch = ifBody.match(/(\w+)\s*=\s*(\w+)\[(\w+)\]/);
                  if (assignMatch) {
                    const target = assignMatch[1];
                    const srcArray = assignMatch[2];
                    const srcIndex = assignMatch[3];
                    if (context[srcArray] && context[srcIndex] !== undefined) {
                      context[target] = context[srcArray][context[srcIndex]];
                    }
                  }
                }
              }
              continue;
            }
            
            // Handle sum+=arr[i]
            const addArrMatch = loopBody.substring(bodyPos).match(/^(\w+)\s*\+=\s*(\w+)\[(\w+)\]/);
            if (addArrMatch) {
              const target = addArrMatch[1];
              const arrayName = addArrMatch[2];
              const indexVar = addArrMatch[3];
              if (context[arrayName] && context[indexVar] !== undefined) {
                context[target] = (context[target] || 0) + context[arrayName][context[indexVar]];
              }
              bodyPos += addArrMatch[0].length;
              // Skip semicolon
              while (bodyPos < loopBody.length && /[\s;]/.test(loopBody[bodyPos])) bodyPos++;
              continue;
            }
            
            // Skip unknown character
            bodyPos++;
          }
        }
        continue;
      }
      
      // Check for cout: cout<<sum or std::cout<<sum
      const coutMatch = mainBody.substring(pos).match(/^(std::)?cout\s*<<\s*([^;]+)/);
      if (coutMatch) {
        const arg = coutMatch[2].trim();
        
        // Check if it's a string literal
        if (arg.startsWith('"') && arg.endsWith('"')) {
          output += arg.slice(1, -1);
        }
        // Check if it's a variable
        else if (context.hasOwnProperty(arg)) {
          output += context[arg];
        }
        // Handle std::endl or endl
        else if (arg === 'std::endl' || arg === 'endl') {
          output += '\n';
        }
        
        pos += coutMatch[0].length;
        // Skip semicolon
        while (pos < mainBody.length && /[\s;]/.test(mainBody[pos])) pos++;
        continue;
      }
      
      // Check for printf
      const printfMatch = mainBody.substring(pos).match(/^printf\s*\(\s*"([^"]*)"\s*,\s*([^)]+)\)/);
      if (printfMatch) {
        const format = printfMatch[1];
        const varName = printfMatch[2].trim();
        
        if (context.hasOwnProperty(varName)) {
          output += format.replace(/%d/g, context[varName].toString());
        }
        
        pos += printfMatch[0].length;
        while (pos < mainBody.length && /[\s;]/.test(mainBody[pos])) pos++;
        continue;
      }
      
      const printfSimpleMatch = mainBody.substring(pos).match(/^printf\s*\(\s*"([^"]*)"\s*\)/);
      if (printfSimpleMatch) {
        output += printfSimpleMatch[1].replace(/\\n/g, '\n');
        pos += printfSimpleMatch[0].length;
        while (pos < mainBody.length && /[\s;]/.test(mainBody[pos])) pos++;
        continue;
      }
      
      // Skip unknown character
      pos++;
    }

    return output || "Program executed successfully (no output)";
  } catch (error: any) {
    return "Execution error: " + error.message;
  }
};

// Note: A full in-browser C++ compiler (like clang.wasm) is very heavy (100MB+) and requires
// complex server configuration for WASM assets. For this frontend-only demo, we will
// use a simple interpreter for basic C++ programs.
// In a real production environment, you would load 'clang.wasm' from a CDN or local public folder.

export const runCpp = async (code: string): Promise<RuntimeOutput> => {
  const startTime = performance.now();
  
  // Simulate compilation delay
  await new Promise(resolve => setTimeout(resolve, 500));

  let stdout = "";
  let stderr = "";

  try {
    stdout = executeSimpleCpp(code);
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

export const runC = runCpp; // Re-use for C for now
