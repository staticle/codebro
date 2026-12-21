Count the ways to cut `nums` into contiguous non-empty segments so that every segment has `max - min <= k`. The trap is the natural DP `f[r] = sum of f[p-1]` over every valid start `p` of the last segment: with `n` up to `5 * 10^4` that is `O(n^2)` transitions. What saves it: for each right end the valid starts form a suffix, and prefix sums collapse that range into one subtraction.

## The key observation

For a fixed right end `r`, let `l` be the smallest start such that the window `nums[l..r]` has `max - min <= k`. Every larger start is also valid, since removing elements cannot increase `max - min`, and every smaller one is invalid. So `f[r] = f[l-1] + f[l] + ... + f[r-1]`, a contiguous range of the DP array. With `g[t] = f[0] + ... + f[t]`, that range sum is `g[r-1] - g[l-2]`.

## Approach

Sweep `r` from 1 to `n`, inserting `nums[r-1]` into a multiset window. While the window's maximum minus minimum exceeds `k`, remove `nums[l-1]` and advance `l`. Then compute `f[r]` from the `g` range and update `g[r]`. `f[0] = g[0] = 1` seeds the empty prefix.

```text
f[0] = 1; g[0] = 1; l = 1
for r = 1 .. n:
    insert nums[r-1] into window
    while max(window) - min(window) > k:
        remove nums[l-1] from window
        l += 1
    f[r] = g[r-1] - (l >= 2 ? g[l-2] : 0)   // mod
    g[r] = g[r-1] + f[r]                     // mod
return f[n]
```

`f[r]` counts valid partitions of the prefix of length `r`, grouped by the start `p` of the last segment: it contributes `f[p-1]` when `nums[p-1..r-1]` is valid. The two-pointer invariant says exactly the starts `p >= l` are valid, so the sum is `g[r-1] - g[l-2]`. Every partition is counted once by its last cut, and `f[0] = 1` represents the empty prefix. The answer `f[n]` counts all valid partitions.

## Complexity

- **Time:** `O(n log n)` with a balanced multiset (the C++ `multiset`, Java `TreeMap` and Rust `BTreeMap` references); `O(n)` with two monotonic deques. The Python reference keeps a sorted list, whose insertion is `O(n)`, so its worst case is `O(n^2)` with small constants.
- **Space:** `O(n)` for the DP and prefix-sum arrays (plus the window).

## Edge cases

- `k = 0`: segments must be constant, so equal runs are forced together.
- `k` at least the range of the whole array: every cut is valid, giving `2^(n-1)` modulo.
- The window always holds at least one element, so the `while` loop never empties it.
- `l = 1`: the `g[l-2]` term does not exist and is skipped.
- Modulo subtraction must add `mod` before taking the remainder.
- Two equal adjacent values can share a segment even when `k = 0`.
- `n = 2`: the answer is 2 when the pair is compatible with `k`, else 1.
