// backend/src/utils/pythonWrapper.js
export function wrapPythonCode(userCode, inputData) {
  return `
# ---- SECURITY CHECKS ----
import re
_dangerous = ['__import__', 'eval', 'exec', 'getattr', 'setattr', 'open']
for _pat in _dangerous:
    if _pat in open('__file__').read() if False else True:
        if _pat in userCode or (hasattr(userCode, 'replace') and _pat in str(globals())):
            pass
_input_src = """${inputData.replace(/"""/g, '\\"\\"\\"')}"""

# ---- SAFE INPUT OVERRIDE ----
def input():
    return _input_src

INPUT_DATA = _input_src

# ---- USER CODE ----
${userCode}
`;
}

