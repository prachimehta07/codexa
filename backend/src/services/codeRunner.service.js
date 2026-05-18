import fs from "fs";
import path from "path";
import { spawn } from "child_process";
import { v4 as uuid } from "uuid";

const TIME_LIMIT_MS = 5000;
const MEMORY_LIMIT_MB = 256;
const MEMORY_LIMIT_KB = MEMORY_LIMIT_MB * 1024;
const CPU_LIMIT = 1;
const DOCKER_IMAGE = process.env.DOCKER_RUNNER_IMAGE || "python:3.11-alpine";
const RUNNER_SCRIPT_PATH = path.resolve(process.cwd(), "docker", "runner.sh");
const MEASURE_SCRIPT_PATH = path.resolve(process.cwd(), "docker", "measure_memory.py");

/* 🔒 Sandbox: restrict Python built-ins */
function wrapPythonCode(userCode, inputData = "") {
  // Check if user defined solve() function
  const solveNoArgs = /def\s+solve\s*\(\s*\)\s*:/;
  const solveWithArgs = /def\s+solve\s*\([^)]+\)\s*:/;
  const hasMainBlock = /if\s+__name__\s*==\s*["']__main__["']/;
  const safeInput = inputData.replace(/"""/g, '\\"\\"\\"');

  // Auto-detect and auto-call solve() if defined (LeetCode/HackerRank style)
  if ((solveNoArgs.test(userCode) || solveWithArgs.test(userCode)) && !hasMainBlock.test(userCode)) {
    return `
__builtins__ = {
  'print': print, 'input': input, 'range': range, 'len': len,
  'int': int, 'float': float, 'str': str, 'list': list,
  'dict': dict, 'set': set, 'tuple': tuple, 'enumerate': enumerate,
  'map': map, 'filter': filter, 'min': min, 'max': max, 'sum': sum, 'abs': abs
}
_input_raw = """${safeInput}"""
_input_lines = _input_raw.strip().split('\\n') if _input_raw.strip() else ['']
_input_idx = 0
def input():
    global _input_idx
    line = _input_lines[_input_idx] if _input_idx < len(_input_lines) else ''
    _input_idx += 1
    return line

${userCode}

# Auto-call solve() - supports both solve() and solve(arr, target) patterns
import sys
if 'solve' in dir():
    _sig = solve.__code__.co_varnames[:solve.__code__.co_argcount]
    if len(_sig) == 0:
        solve()
    elif len(_sig) == 1:
        solve(_input_raw)
    elif len(_sig) == 2:
        _data = list(map(int, _input_raw.split()))
        solve(_data[0] if len(_data) > 0 else 0, _data[1] if len(_data) > 1 else 0)
`;
  }

  return `
__builtins__ = {
  'print': print, 'input': input, 'range': range, 'len': len,
  'int': int, 'float': float, 'str': str, 'list': list,
  'dict': dict, 'set': set, 'tuple': tuple, 'enumerate': enumerate,
  'map': map, 'filter': filter, 'min': min, 'max': max, 'sum': sum, 'abs': abs
}
_input_raw = """${safeInput}"""
_input_lines = _input_raw.strip().split('\\n') if _input_raw.strip() else ['']
_input_idx = 0
def input():
    global _input_idx
    line = _input_lines[_input_idx] if _input_idx < len(_input_lines) else ''
    _input_idx += 1
    return line
${userCode}
`;
}

export const runPythonCode = (code, input) => {
  return new Promise((resolve) => {
    const jobId = uuid();
    const tempDir = path.join("temp", "docker", jobId);
    const containerName = `runner-${jobId}`;

    fs.mkdirSync(tempDir, { recursive: true });

    const mainPath = path.join(tempDir, "main.py");
    const inputPath = path.join(tempDir, "input.txt");
    const outputPath = path.join(tempDir, "output.txt");
    const errorPath = path.join(tempDir, "error.txt");
    const exitPath = path.join(tempDir, "exitcode.txt");
    const memoryPath = path.join(tempDir, "memory.txt");
    const runnerPath = path.join(tempDir, "runner.sh");
    const measurePath = path.join(tempDir, "measure_memory.py");

    fs.writeFileSync(mainPath, wrapPythonCode(code, input ?? ""));
    fs.writeFileSync(inputPath, input ?? "");
    fs.writeFileSync(runnerPath, fs.readFileSync(RUNNER_SCRIPT_PATH));
    fs.writeFileSync(measurePath, fs.readFileSync(MEASURE_SCRIPT_PATH));

    const startTime = process.hrtime.bigint();
    let timedOut = false;

    const dockerVolume = `${path.resolve(tempDir).replace(/\\/g, "/")}`;
    const dockerArgs = [
      "run",
      "--rm",
      "--name",
      containerName,
      "--cpus",
      String(CPU_LIMIT),
      "--memory",
      `${MEMORY_LIMIT_MB}m`,
      "--memory-swap",
      `${MEMORY_LIMIT_MB}m`,
      "--pids-limit",
      "128",
      "--network",
      "none",
      "-v",
      `${dockerVolume}:/workspace`,
      "-w",
      "/workspace",
      DOCKER_IMAGE,
      "sh",
      "/workspace/runner.sh"
    ];

    const child = spawn("docker", dockerArgs, { stdio: ["ignore", "pipe", "pipe"] });

    const timeout = setTimeout(() => {
      timedOut = true;
      spawn("docker", ["kill", containerName]);
    }, TIME_LIMIT_MS + 200);

    child.on("close", (code) => {
      clearTimeout(timeout);
      const endTime = process.hrtime.bigint();
      const executionTimeMs = Number(endTime - startTime) / 1_000_000;

      let stdout = "";
      let stderr = "";
      let exitCode = 0;
      let peakMemoryKB = 0;

      try {
        stdout = fs.existsSync(outputPath) ? fs.readFileSync(outputPath, "utf-8").trim() : "";
        stderr = fs.existsSync(errorPath) ? fs.readFileSync(errorPath, "utf-8").trim() : "";
        exitCode = fs.existsSync(exitPath) ? parseInt(fs.readFileSync(exitPath, "utf-8"), 10) : 0;
        const memoryBytes = fs.existsSync(memoryPath)
          ? parseInt(fs.readFileSync(memoryPath, "utf-8"), 10)
          : 0;
        peakMemoryKB = Number.isFinite(memoryBytes) ? Math.round(memoryBytes / 1024) : 0;
      } catch {
        // Ignore read errors
      }

      try {
        fs.rmSync(tempDir, { recursive: true, force: true });
      } catch {
        // Ignore cleanup failures
      }

      if (timedOut) {
        return resolve({
          verdict: "Time Limit Exceeded",
          output: "",
          executionTimeMs,
          memoryUsedKB: peakMemoryKB
        });
      }

      if (peakMemoryKB >= MEMORY_LIMIT_KB) {
        return resolve({
          verdict: "Memory Limit Exceeded",
          output: "",
          executionTimeMs,
          memoryUsedKB: peakMemoryKB
        });
      }

      if (exitCode !== 0 || code !== 0) {
        const compilationError = stderr.includes("SyntaxError") || stderr.includes("IndentationError");
        return resolve({
          verdict: compilationError ? "Compilation Error" : "Runtime Error",
          output: stderr || "Execution failed",
          executionTimeMs,
          memoryUsedKB: peakMemoryKB
        });
      }

      return resolve({
        verdict: "OK",
        output: stdout.trim(),
        executionTimeMs: Math.round(executionTimeMs * 100) / 100,
        memoryUsedKB: peakMemoryKB
      });
    });
  });
};
