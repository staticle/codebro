Remove the first `k` indices listed in `removable` from `s`, check that `p` is still a subsequence, and maximize `k`. With `|s|` up to $10^5$, testing each `k` by rescanning costs $O(n \cdot r) \approx 10^{10}$ operations - the naive trap. The key observation is monotonicity: the string after `k-1` removals contains the string after `k` removals as a subsequence, so if `p` survives `k` removals it survives any smaller number. Feasibility is therefore a prefix of `[0, r]`, and binary search finds its end.

## Approach

1. `check(k)`: mark the first `k` indices of `removable` in a boolean array, then run two pointers - `i` over `s`, `j` over `p` - skipping marked positions and advancing `j` whenever `s[i] == p[j]`. Return whether `j` reached the end of `p`.
2. Binary search `k` over `[0, len(removable)]` with the upper midpoint: `check(0)` is true by the constraints, so keep `l = 0` feasible and `r = len(removable)` as the largest candidate.
3. If `check(mid)`, set `l = mid`; otherwise `r = mid - 1`. Return `l`.

The upper midpoint is what lets the search converge on the last feasible value instead of stalling.

```text
maximumRemovals(s, p, removable):
    check(k):
        removed = boolean array of length s.length, all false
        for i in removable[0..k-1]: removed[i] = true
        i = j = 0
        while i < s.length and j < p.length:
            if not removed[i] and s[i] == p[j]: j += 1
            i += 1
        return j == p.length

    l, r = 0, len(removable)
    while l < r:
        mid = (l + r + 1) / 2
        if check(mid): l = mid
        else: r = mid - 1
    return l
```

`check` exactly simulates the definition: marked characters are deleted, order is preserved, and the greedy two-pointer match succeeds precisely when `p` is a subsequence (matching each character of `p` at its earliest opportunity never hurts). Monotonicity makes the feasible set a prefix, so the binary search returns its largest element, and `l` is always feasible while everything above `r` is not.

## Complexity

- **Time:** $O(n \log r)$ - each check scans `s` once, and there are $O(\log r)$ checks.
- **Space:** $O(n)$ for the removed marker array.

## Edge cases

- `removable` is empty: the answer is 0.
- All removals still leave `p` intact: the answer is `len(removable)`.
- `p == s`: any removal breaks the subsequence, so 0.
- `p` has length 1: the answer is the last removal index that does not delete every occurrence.
- Removed indices that the matching subsequence never uses do not affect the check.
