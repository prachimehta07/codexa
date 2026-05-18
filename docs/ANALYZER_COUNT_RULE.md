Rule: Detect `.count()` usage inside loops

Rationale
- Calling `.count()` (or any O(n) operation) inside a loop that iterates over the same sequence repeatedly turns an otherwise linear algorithm into quadratic time in the worst case.
- This pattern frequently appears in beginner submissions and can cause severe performance problems on large inputs.

Detection
- We provide a lightweight AST-based detector: `tools/detect_count_in_loop.py`.
- It flags calls to `obj.count(...)` or `count(...)` that appear inside `for` or `while` loops.

Action
- When the detector flags a submission, the platform should:
  - Show a warning explaining the quadratic risk and link to learning materials.
  - Suggest an O(n) alternative pattern: count all elements in one pass (using a dict/Counter or a fixed-size array) and then perform a single scan to find the result.

Suggested fix (student-facing example)
```python
from collections import Counter
s = input().strip()
cnt = Counter(s)
for ch in s:
    if cnt[ch] == 1:
        print(ch)
        break
else:
    print(-1)
```

Notes
- The detector is intentionally conservative: it only flags probable problematic patterns. Manual review may be necessary for corner cases where `.count()` is acceptable.
