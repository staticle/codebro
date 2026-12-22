We may delete at most one element from `nums` to obtain `arr`, and the score is the number of split positions `i` where `gcd(arr[0..i]) == gcd(arr[i+1..])`. We want the best score over all deletions, including none. With `n` up to `10^5`, trying every deletion and recomputing the gcds from scratch is `O(n^2 log V)` - around `10^10` gcd steps - which is the naive trap. The reference solution instead exploits how rarely a gcd chain changes.

## The key observation

Deleting `nums[i]` can only change prefix gcds if `nums[i]` was a strict record of the prefix gcd chain: `gcd(nums[0..i]) != gcd(nums[0..i-1])`. Every strict drop at least halves the value, because the new gcd is a proper divisor of the old one, so below `10^9` there are at most about 30 such records from the left - and the same from the right. If `nums[i]` is a record in neither direction, deleting it leaves every prefix and suffix gcd unchanged, so every surviving split keeps its validity and the score cannot exceed the score without deletion. Only record positions are worth trying.

## Approach

- `calc(arr)` scores an array in `O(m)`: build prefix gcds `pre` and suffix gcds `suf`, then count `i` with `pre[i] == suf[i+1]`.
- `mark(arr)` returns a boolean per index, true exactly where the running prefix gcd strictly changes (`pos[0] = true`).
- Compute `pos1 = mark(nums)` and `pos2 = mark(reversed(nums))`.
- Start with `ans = calc(nums)`.
- For every `i` where `pos1[i]` or `pos2[n-1-i]` is true, delete `nums[i]`, score the shortened array and keep the maximum.

```text
calc(arr):
    pre[0] = arr[0]
    for i in 1..m-1: pre[i] = gcd(pre[i-1], arr[i])
    suf[m-1] = arr[m-1]
    for i in m-2..0: suf[i] = gcd(suf[i+1], arr[i])
    return |{ i in [0, m-2] : pre[i] == suf[i+1] }|

mark(arr):
    pos[0] = true; g = arr[0]
    for i in 1..n-1:
        ng = gcd(g, arr[i])
        pos[i] = (ng != g)
        g = ng
    return pos
```

`calc` is exact by construction: `pre[i]` is the gcd of the first `i+1` elements and `suf[i+1]` the gcd of the rest, so the comparison is precisely the split condition. For a non-record `i`, deleting it maps every split of the shortened array to a distinct original split whose two gcds are unchanged (prefixes use `gcd(nums[0..i]) == gcd(nums[0..i-1])`, suffixes the mirrored fact), and the only original split lost is `i` itself. So `calc(nums without i) <= calc(nums)` and such deletions cannot beat the no-deletion answer. Every deletion that could beat it is a record, and all records are enumerated.

## Complexity

- **Time:** `O(n log V)` - at most `O(log V)` records per direction, each removal costs `O(n)`.
- **Space:** `O(n)` for the prefix/suffix arrays and the shortened copy.

## Edge cases

- `n = 2`: the single split is valid only if both elements are equal; deleting leaves a length-1 array with no splits, so `[8,8]` answers 1 and everything else 0.
- All elements equal: every split is valid and deleting only removes splits, so deleting nothing wins.
- `[10,30,15,10]`: deleting `15` gives `[10,30,10]` with 2 valid splits.
- A repeated large prime in the middle: deleting it changes no gcd, correctly skipped.
- `nums[i] >= 1`, so the gcd chain is well-defined; sums stay in 32 bits but other languages may still need care with `int` gcds.
