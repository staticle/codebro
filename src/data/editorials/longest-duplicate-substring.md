Find any longest substring of `s` that occurs at least twice, where occurrences may overlap, or `""` if there is none. With `n` up to 30,000, enumerating substrings or comparing pairs is the trap: the naive pair comparison is cubic, and even a set of all substrings costs quadratic memory and time.

## The key observation

The property is monotone: if a duplicate of length `L` exists, deleting its last character gives a duplicate of length `L-1`. So binary search on the length. For a fixed length, a duplicate exists exactly when two windows of that length have equal content, and a rolling hash answers each window in constant time. The reference uses base 131 with no modulus: every character code is below 131, so a substring's hash is literally its base-131 numeral, and equal hashes of equal length mean equal substrings - no collision handling is needed.

## Approach

- Precompute powers `p[i] = 131^i` and prefix hashes `h[i+1] = h[i] * 131 + ord(s[i])`.
- `check(L)` slides a window of length `L`, computes `h[j] - h[i-1] * p[L]`, stores hashes in a set, and returns the substring as soon as a hash repeats.
- Binary search `L` in `[0, n]`, keeping the substring from the last successful check.

```text
base = 131
p[0] = 1
for i in 0 .. n-1:
    p[i+1] = p[i] * base
    h[i+1] = h[i] * base + ord(s[i])

check(L):
    seen = empty set
    for i in 1 .. n-L+1:
        j = i + L - 1
        t = h[j] - h[i-1] * p[L]
        if t in seen: return s[i-1 .. j-1]
        seen.add(t)
    return ""

lo = 0; hi = n; ans = ""
while lo < hi:
    mid = (lo + hi + 1) / 2
    t = check(mid)
    if t != "": lo = mid; ans = t
    else: hi = mid - 1
return ans
```

For a fixed length, the hash of `s[a..b]` is the base-131 number whose digits are the character codes. All digits are less than 131, so the representation is unique: two windows of the same length hash equal exactly when they are equal strings. Hence `check(L)` returns a duplicate exactly when one of length `L` exists. Monotonicity makes the predicate true for all lengths up to some maximum and false above it, so the upper-midpoint binary search converges to that maximum, and `ans` holds the substring found at the last true check. If no duplicate exists, the search falls to length 0 and `ans` stays empty.

## Complexity

- **Time:** `O(n log n)` hash operations - `O(log n)` checks, each hashing `O(n)` windows.
- **Space:** `O(n)` for the power and prefix arrays plus the per-check set.

Each hash is an arbitrary-precision integer of `O(n)` bits in the reference, so the bit-level cost per operation grows with `n`; the `O(n log n)` count is in terms of hash operations.

## Edge cases

- No repeated substring (`"abcd"`): returns `""`.
- Overlapping repeats (`"aaaa"`): returns `"aaa"`, since occurrences may overlap.
- Two identical characters (`"aa"`): returns `"a"`.
- A repeated pattern (`"ababab"`): returns `"abab"`.
- Length 0 is never accepted, because an empty check result is falsy and is treated as failure.
- Because digits are below the base, the hash set never produces a false duplicate.
