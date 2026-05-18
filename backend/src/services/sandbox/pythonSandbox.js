// backend/src/services/sandbox/pythonSandbox.js

import { spawnSync } from "child_process";

/**
 * Validates Python code using AST inspection
 * Blocks dangerous constructs BEFORE execution
 */
export const validatePythonCode = (code) => {
  const pythonScript = `
import ast
import sys

code = sys.stdin.read()

FORBIDDEN_NODES = ()

FORBIDDEN_NAMES = {
    "eval", "exec", "open", "compile",
    "__import__", "globals", "locals",
    "getattr", "setattr", "delattr",
    "vars", "open", "type", "memoryview"
}

FORBIDDEN_ATTRS = {
    "system", "popen", "fork", "kill",
    "remove", "unlink", "rmdir",
    "walk", "listdir", "getattr", "setattr"
}

FORBIDDEN_IMPORTS = {
  "os", "sys", "subprocess", "socket", "shutil", "pathlib"
}

class SecurityVisitor(ast.NodeVisitor):
    def visit(self, node):
        if isinstance(node, FORBIDDEN_NODES):
            raise Exception(f"Forbidden syntax: {type(node).__name__}")

        if isinstance(node, ast.Import):
            for alias in node.names:
                if alias.name.split(".")[0] in FORBIDDEN_IMPORTS:
                    raise Exception(f"Forbidden import: {alias.name}")

        if isinstance(node, ast.ImportFrom):
            module = (node.module or "").split(".")[0]
            if module in FORBIDDEN_IMPORTS:
                raise Exception(f"Forbidden import: {node.module}")

        # function calls
        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Name):
                if node.func.id in FORBIDDEN_NAMES:
                    raise Exception(f"Forbidden function: {node.func.id}")

        # attribute access (obj.attr)
        if isinstance(node, ast.Attribute):
            if node.attr in FORBIDDEN_ATTRS:
                raise Exception(f"Forbidden attribute: {node.attr}")

        self.generic_visit(node)

try:
  tree = ast.parse(code)
  SecurityVisitor().visit(tree)
  print("OK")
except SyntaxError as e:
  print(f"SYNTAX_ERROR: {e.msg} (line {e.lineno})")
except Exception as e:
  print("BLOCKED:", e)
`;

  // Run validation: pass script via -c and user code via stdin
  const validation = spawnSync("python", ["-c", pythonScript], {
    input: code,
    encoding: "utf-8"
  });

  const output = validation.stdout.trim();
  const errorOutput = validation.stderr.trim();

  if (process.env.NODE_ENV !== "production") {
    console.log("[SANDBOX] validation output:", output || "<empty>");
    if (errorOutput) {
      console.log("[SANDBOX] validation stderr:", errorOutput);
    }
  }

  if (output.startsWith("SYNTAX_ERROR")) {
    return {
      allowed: false,
      kind: "Compilation Error",
      reason: output
    };
  }

  if (output.startsWith("BLOCKED")) {
    return {
      allowed: false,
      kind: "Rejected",
      reason: output
    };
  }

  return {
    allowed: true
  };
};
