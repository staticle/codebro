The same task as the easy version - flip at most `numOps` bits of a binary string to minimize the longest equal run - but now the string can have `10^5` characters. A DP over position, current run length and flips used is `O(n * numOps)` and far too slow, and re-checking every bound naively is `O(n^2)`. Feasibility is monotone in the bound, so the intended solution binary searches the answer with a linear check. The naive trap is the run-splitting formula for `m = 1`: there the goal is a fully alternating string, and the formula undercounts because a flip can join two runs.

## The key observation

A bound `m` is feasible iff at most `numOps` flips can ensure no run exceeds `m`, and feasibility is monotone in `m`. For `m >= 2`, a run of `L` equal characters costs exactly `floor(L/(m+1))`: each disjoint block of `m+1` equal characters must contain a flip, and flipping every `(m+1)`-th character splits the run into pieces of length at most `m`. For `m = 1` the final string has no equal neighbors, so it must be `0101...` or `1010...`, and the cost is the smaller Hamming distance to those two.

## Approach

Binary search `m` in `[1, n]`, calling `check(m)`. The check makes one pass. For `m == 1`, count matches with the `01` pattern; the other pattern matches exactly the remaining `n - cnt` positions, so the cost is `min(cnt, n - cnt)`. For `m > 1`, accumulate `run // (m + 1)` at the end of every maximal run. Accept `m` when the total is at most `numOps`.

```text
check(m):
    cost = 0
    if m == 1:
        matches = count of i where s[i] == ('0' if i even else '1')
        cost = min(matches, n - matches)
    else:
        run = 0
        for i in 0..n-1:
            run += 1
            if i == n-1 or s[i] != s[i+1]:
                cost += run // (m + 1)
                run = 0
    return cost <= numOps

lo, hi = 1, n
while lo < hi:
    mid = (lo + hi) // 2
    if check(mid): hi = mid
    else:          lo = mid + 1
return lo
```

For `m >= 2` the per-run cost is both necessary and sufficient. In a run of length `L`, the `floor(L/(m+1))` disjoint blocks of `m+1` consecutive positions each need a flip, and no flip serves two blocks. Conversely, flips placed every `m+1` positions - shifted by one at a boundary when a piece would merge into the next run - keep every piece at most `m` long. For `m = 1`, a string with maximum run `1` alternates, and each position is fixed independently, so the Hamming distance is exact. Since `check(m)` implies `check(m+1)`, binary search finds the smallest feasible bound.

| bound | cost for a run of length `L` |
| --- | --- |
| `m = 1` | global: Hamming distance to an alternating string |
| `m >= 2` | `floor(L / (m + 1))` per run |

## Complexity

- **Time:** `O(n log n)` - `O(log n)` checks, each a single `O(n)` pass. This is what makes the `10^5` limit comfortable.
- **Space:** `O(1)` extra.

## Edge cases

- `numOps = 0`: the answer is the longest existing run.
- `numOps >= n/2`: answer `1`.
- Alternating input: `1` with no flips.
- `n = 1`: the range collapses to `1`.
- All characters equal: `floor(n/(m+1))` flips for bound `m`.
- `m = 1` must bypass the run formula, which undercounts when a flip joins two runs.
