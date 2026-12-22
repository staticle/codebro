Deleting elements to make every adjacent XOR non-zero: since `a[i] XOR a[i+1] == 0` exactly when `a[i] == a[i+1]`, a sharp array is simply one with no equal adjacent pair. With `n <= 100` the trap is reaching for a longest-subsequence DP keyed on the last kept value - it works, but it is entirely unnecessary, because the answer is a counting argument over runs.

## The key observation

Split the array into maximal runs of equal values. Inside a run of length `L`, at most one element can survive: if two survived, every kept element between them is from the same run (there are no other values there), so some adjacent pair in the result would be equal. Keeping exactly one per run is sufficient, because consecutive kept elements then come from different runs and have different values. So the minimum deletions is `sum(L - 1)` over runs, which is exactly the number of adjacent equal pairs in the original array.

## Approach

The reference just counts `x == y` over every adjacent pair.

```text
ans = 0
for i in 1 .. n-1:
    if nums[i] == nums[i-1]:
        ans += 1
return ans
```

Each adjacent equal pair accounts for one element beyond the first in its run, so the count equals `sum(L - 1)`: the lower bound from the argument above, achieved by deleting all but one element of each run. No DP is needed, and the result depends only on equality patterns, not on the values themselves.

## Complexity

- **Time:** $O(n)$ - one pass.
- **Space:** $O(1)$.

## Edge cases

- Already sharp: answer 0.
- All equal: answer `n - 1` (keep one element).
- `[4, 4, 9, 4]`: one equal pair, answer 1 - deleting either 4 works.
- Runs of length 1 contribute nothing.
