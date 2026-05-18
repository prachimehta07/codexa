import random
import string
import time
import tracemalloc
from first_non_repeating import naive, counter_approach, ascii_array_approach, lowercase_array_approach


def run_func(func, s_input, as_bytes=False):
    tracemalloc.start()
    t0 = time.perf_counter()
    if as_bytes:
        res = func(s_input)
    else:
        res = func(s_input)
    t1 = time.perf_counter()
    current, peak = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    return (t1 - t0), peak, res


def gen_lowercase(n):
    return ''.join(random.choices(string.ascii_lowercase, k=n))


def gen_bytes(n):
    return bytes(random.getrandbits(8) for _ in range(n))


def bench_one(size, trials=3):
    s = gen_lowercase(size)
    s_bytes = s.encode()
    funcs = [
        ('naive', naive, False),
        ('counter', counter_approach, False),
        ('lower_arr', lowercase_array_approach, False),
        ('ascii_arr', ascii_array_approach, True)
    ]
    results = {}
    for name, fn, is_bytes in funcs:
        times = []
        peaks = []
        out = None
        for _ in range(trials):
            t, p, out = run_func(fn, s_bytes if is_bytes else s, as_bytes=is_bytes)
            times.append(t)
            peaks.append(p)
        results[name] = (sum(times)/len(times), max(peaks), out)
    print(f"Size={size}")
    for k, v in results.items():
        t, p, out = v
        print(f"  {k:10s}: time={t*1000:.3f} ms, peak={p/1024:.1f} KiB, out={out}")
    print()


def main():
    sizes = [1000, 5000, 20000]
    for sz in sizes:
        bench_one(sz, trials=5)

if __name__ == '__main__':
    main()
