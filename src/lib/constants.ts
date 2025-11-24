
export const SUPPORTED_LANGUAGES = [
  { id: "javascript", name: "JavaScript", defaultCode: "console.log('Hello, World!');" },
  { id: "python", name: "Python", defaultCode: "print('Hello, World!')" },
  { id: "cpp", name: "C++", defaultCode: "#include <iostream>\n\nint main() {\n    std::cout << \"Hello, World!\" << std::endl;\n    return 0;\n}" },
  { id: "c", name: "C", defaultCode: "#include <stdio.h>\n\nint main() {\n    printf(\"Hello, World!\\n\");\n    return 0;\n}" },
  { id: "java", name: "Java", defaultCode: "public class Main {\n    public static void main(String[] args) {\n        System.out.println(\"Hello, World!\");\n    }\n}" },
];

export type LanguageId = "javascript" | "python" | "cpp" | "c" | "java";
