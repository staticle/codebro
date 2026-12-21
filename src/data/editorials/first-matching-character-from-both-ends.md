We need the smallest index `i` where `s[i]` equals its mirror partner `s[n - i - 1]`, or -1 when no index satisfies the equation. With `n` up to 100 the scan is trivially cheap, so the interesting part is not speed but the meaning of "smallest". Two traps: walking two pointers inward from both ends finds *some* match but not necessarily the one with the smallest left index, and the middle character of an odd-length string always matches itself, so odd strings never return -1.

## Approach

Scan `i` upward from 0 and return the first index that matches. Because the scan visits indices in increasing order, the first hit is automatically the smallest one - no post-processing needed.

The loop only needs to run to `n // 2` inclusive. For `i > n // 2` the pair `(i, n - i - 1)` mirrors a pair already checked with a smaller left index, so re-checking it can never produce a smaller answer. For even `n` the extra iteration at `i = n / 2` compares `s[n/2]` with `s[n/2 - 1]`, the same pair as `i = n/2 - 1`; if it matched, that smaller index would have returned first, so the redundant check is harmless. For odd `n` the iteration at `i = n // 2` compares the middle character with itself and always succeeds.

```text
for i in 0 .. len(s) // 2:
    if s[i] == s[len(s) - i - 1]:
        return i
return -1
```

Every candidate pair is examined exactly once in increasing order of `i`, and pairs with `i > n // 2` duplicate earlier comparisons, so the first return is the minimum matching index and the final -1 means no pair matches at all. Walk through `"abcacbd"` with `n = 7`: `i = 0` compares `a` with `d` (no), `i = 1` compares `b` with `b` (yes), so the answer is 1. `"abcacbd"` never reaches the middle because the scan stops at the first match.

## Complexity

- **Time:** `O(n)` - one pass over at most `n // 2 + 1` indices.
- **Space:** `O(1)` beyond the input.

## Edge cases

- Odd-length strings always have an answer: the middle character matches itself, so the result is at most `(n - 1) / 2`.
- `n = 1`: the single character matches its own mirror at index 0.
- `"abc"`: `i = 1` is the middle, matches itself, returns 1.
- `"abcdab"`: no pair matches at any `i`, returns -1.
- Repeated letters: the leftmost matching pair wins because the scan goes in increasing `i`.
- Even `n`: the final loop iteration re-checks an already-compared pair and never changes the result.
