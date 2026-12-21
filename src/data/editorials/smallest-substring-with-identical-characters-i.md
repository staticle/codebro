Flip at most `numOps` characters of a binary string to minimize its longest run of equal characters. The string has at most 1000 characters, so even heavy checks are affordable, but the structure is the same as in the hard version: feasibility is monotone, so the answer can be binary searched. The naive trap is a greedy that decides flips left to right - a flip can merge pieces of neighboring runs - and forgetting that the target for `m = 1` is a fully alternating string.

## The key observation

If a longest run of length `m` is achievable, any larger bound is too, so feasibility can be binary searched. For a fixed `m >= 2`, runs are independent: a run of `L` equal characters must be broken into pieces of at most `m`, which takes exactly `floor(L / (m + 1))` flips - every block of `m + 1` consecutive equal characters needs at least one flip, and flipping every `(m + 1)`-th character meets the bound. For `m = 1` the final string must alternate, so the cost is the Hamming distance to `0101...` or to `1010...`, whichever is smaller.

## Approach

Binary search `m` in `[1, n]`. In `check(m)`, walk the string once. For `m == 1`, count positions matching the `01` pattern and take `min(cnt, n - cnt)`, since the `10` pattern matches exactly where `01` does not. For `m > 1`, track the current run length and add `length // (m + 1)` whenever a run ends. The bound is feasible when the total is at most `numOps`.

```text
check(m):
    cnt = 0
    if m == 1:
        for i in 0..n-1:
            if s[i] == ('0' if i even else '1'): cnt += 1
        cnt = min(cnt, n - cnt)
    else:
        run = 0
        for i in 0..n-1:
            run += 1
            if i == n-1 or s[i] != s[i+1]:
                cnt += run // (m + 1)
                run = 0
    return cnt <= numOps

l, r = 1, n
while l < r:
    mid = (l + r) // 2
    if check(mid): r = mid
    else:          l = mid + 1
return l
```

For `m >= 2`, each run of length `L` contains `floor(L/(m+1))` disjoint blocks of `m+1` equal characters, and one flip lies in at most one block, so that many flips are necessary. They are also sufficient: flips placed every `m+1` positions, shifted by one at a boundary when a piece would merge into the next run, leave every piece at most `m` long. For `m = 1`, every valid final string is one of the two alternating strings and each position can be fixed independently, so the smaller Hamming distance is exact. Since `check` is monotone in `m`, the binary search returns the smallest feasible bound.

## Complexity

- **Time:** `O(n log n)` - `O(log n)` checks, each a single `O(n)` pass. With `n <= 1000` this is far below the limit.
- **Space:** `O(1)` extra.

## Edge cases

- `numOps = 0`: the answer is the longest existing run.
- Already alternating input: `m = 1` costs `0`.
- `numOps >= n/2`: always `1`, since one of the two alternating targets costs at most `n/2`.
- `n = 1`: the binary search range collapses to `1`.
- All characters equal: the cost for bound `m` is `floor(n/(m+1))`.
- `m = 1` must be special-cased; the run formula undercounts because flips can create new equal neighbors.
