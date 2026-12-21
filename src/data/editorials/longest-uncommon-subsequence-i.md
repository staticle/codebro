Given two strings, we want the length of the longest string that is a subsequence of exactly one of them. Both are at most length 100, so the tempting naive move is to enumerate subsequences or run a subsequence DP - but the answer has a closed form. The whole of `a` is always a subsequence of `a`; the only real question is whether it is also a subsequence of `b`.

## Approach

Compare the strings:

- If `a == b`, return `-1`.
- Otherwise return `max(len(a), len(b))`.

```text
if a == b:
    return -1
return max(len(a), len(b))
```

Why equality gives `-1`: identical strings have exactly the same set of subsequences, so nothing is a subsequence of exactly one of them. The problem's third example, `"aaa"` and `"aaa"`, is this case.

Why `max` works otherwise: assume without loss of generality that `len(a) >= len(b)`. The string `a` is a subsequence of itself. If it were also a subsequence of `b`, then `len(a) <= len(b)`, so the lengths would be equal and `a` would be a subsequence of `b` at the same length - which forces `a == b`, contradicting the assumption. Hence `a` is uncommon, with length `len(a) = max(len(a), len(b))`.

No uncommon subsequence can be longer: a subsequence of `a` has length at most `len(a)` and one of `b` at most `len(b)`, so the longer string is optimal. That also explains why `"ab"` versus `"abc"` answers `3` even though `"ab"` is a subsequence of `"abc"`: the whole `"abc"` is not a subsequence of `"ab"`.

## Complexity

- **Time:** `O(m + n)` for the equality comparison in the worst case (it short-circuits on a length mismatch), plus constant work.
- **Space:** `O(1)`.

## Edge cases

- `a == b`: `-1`.
- Equal lengths but different strings, e.g. `"abc"` / `"abd"`: `3`.
- One string a prefix of the other, `"ab"` / `"abc"`: `3`.
- Both single characters, `"a"` / `"b"`: `1`.
- Disjoint alphabets, `"aba"` / `"cdc"`: `3`.
