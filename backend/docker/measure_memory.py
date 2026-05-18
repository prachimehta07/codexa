import os

def read_first(paths):
    for path in paths:
        try:
            with open(path, "r", encoding="utf-8") as handle:
                value = handle.read().strip()
                if value and value != "max":
                    return int(value)
        except Exception:
            continue
    return 0

paths = [
    "/sys/fs/cgroup/memory.peak",
    "/sys/fs/cgroup/memory.max_usage_in_bytes",
    "/sys/fs/cgroup/memory/memory.max_usage_in_bytes",
    "/sys/fs/cgroup/memory.current",
    "/sys/fs/cgroup/memory/memory.usage_in_bytes"
]

print(read_first(paths))
