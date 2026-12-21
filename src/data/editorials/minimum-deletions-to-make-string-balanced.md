You are given a string of `'a'` and `'b'`. It is balanced when no `'b'` occurs before a later `'a'` - equivalently, the kept string is some number of `'a'`s followed by some number of `'b'`s. Deleting a character costs one; return the minimum deletions. The length is up to `10^5`. The naive trap is testing every split point and recounting the `b`s before it plus the `a`s after it, which is `O(n^2)` if recounted naively, or applying a local greedy rule like "delete this `b` because an `a` follows", which is wrong because one deletion can fix many inversions.

## Approach

The reference is a one-pass DP. Let `f[i]` be the minimum deletions needed to balance the prefix `s[0..i-1]`, and `b` the number of `'b'`s in that prefix. For each character:

- `'b'`: it can always be kept at the end of a balanced prefix, so `f[i] = f[i-1]`, then `b += 1`.
- `'a'`: either delete it (`f[i-1] + 1`) or keep it - and then every earlier `'b'` must be deleted, since each would precede this `a`: `min(f[i-1] + 1, b)`.

```text
f[0] = 0
b = 0
for i = 1..n:
    if s[i-1] == 'b':
        f[i] = f[i-1]
        b += 1
    else:
        f[i] = min(f[i-1] + 1, b)
return f[n]
```

The invariant is that `f[i]` is optimal for the prefix and `b` is its exact number of `'b'`s. Consider the last character. If it is `'b'`, appending it to any balanced prefix keeps the string balanced (a trailing `b` violates nothing), and deleting it cannot help, so the optimum equals `f[i-1]`. If it is `'a'`, a balanced result either drops this `a`, costing `f[i-1] + 1`, or keeps it; in the keeping case no `b` may remain before it, so all earlier `b`s are deleted and what remains is all `'a'`s, which is balanced - cost exactly `b`. No cheaper keeping option exists because any kept `b` before the `a` is a violation, and deleting extra `a`s only adds cost. Taking the minimum covers both cases, and induction gives the correctness of `f[n]`.

## Complexity

- **Time:** `O(n)` - one pass with constant work per character.
- **Space:** `O(n)` for the table; only `f[i-1]` is ever read, so a rolling variable makes it `O(1)`.

## Edge cases

- Already balanced, e.g. `"aaabbb"`: `0`.
- All `'a'` or all `'b'`: `0`, both are balanced.
- `"bbbaaa"`: `3` - delete either the three `b`s or the three `a`s.
- Alternating `"abab"`: `2`.
- Single character: `0`.
- Worst case `"bb...aa..."`: `min(#b, #a)`.
