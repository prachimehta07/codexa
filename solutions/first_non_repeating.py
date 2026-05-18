from collections import Counter
import sys


def naive(s: str):
    for i in range(len(s)):
        if s.count(s[i]) == 1:
            return s[i]
    return -1


def counter_approach(s: str):
    cnt = Counter(s)
    for ch in s:
        if cnt[ch] == 1:
            return ch
    return -1


def ascii_array_approach(s_bytes: bytes):
    # works on raw bytes; returns string char or -1
    counts = [0] * 256
    for b in s_bytes:
        counts[b] += 1
    for b in s_bytes:
        if counts[b] == 1:
            return chr(b)
    return -1


def lowercase_array_approach(s: str):
    # optimized for lowercase a-z only; falls back to counter if other chars present
    a = ord('a')
    counts = [0] * 26
    fallback = False
    for ch in s:
        o = ord(ch)
        idx = o - a
        if 0 <= idx < 26:
            counts[idx] += 1
        else:
            fallback = True
            break
    if fallback:
        return counter_approach(s)
    for ch in s:
        if counts[ord(ch) - a] == 1:
            return ch
    return -1


if __name__ == '__main__':
    # CLI for quick manual testing
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument('--mode', choices=['naive','counter','ascii','lower'], default='counter')
    args = parser.parse_args()
    data = sys.stdin.buffer.readline().rstrip(b"\n")
    if args.mode == 'ascii':
        out = ascii_array_approach(data)
    else:
        s = data.decode(errors='ignore')
        if args.mode == 'naive':
            out = naive(s)
        elif args.mode == 'lower':
            out = lowercase_array_approach(s)
        else:
            out = counter_approach(s)
    print(out)
