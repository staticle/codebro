Split an array whose length is a multiple of 3 into triples so that within each triple max minus min is at most `k`; return any valid split or `[]`. With `n` up to `10^5`, searching assignments is hopeless, and the naive trap is greedily matching each small element with whatever partners happen to fit, which can strand a later element. Sorting first removes the combinatorics.

## Approach

Sort `nums`, then take consecutive triples `(nums[0], nums[1], nums[2]), (nums[3], nums[4], nums[5]), ...`. A triple is acceptable exactly when its largest minus its smallest is at most `k` - for a sorted triple the middle element is between them, so the extreme pair decides. If any triple fails, return `[]`; otherwise collect all triples.

```text
sort nums ascending
ans = []
for i in steps of 3:
    t = nums[i .. i+2]
    if t[2] - t[0] > k:
        return []
    ans.append(t)
return ans
```

If the consecutive triple starting at `3t` fails, then `b[3t+2] - b[3t] > k` for the sorted array `b`. Every triple in a valid split has range at most `k`, so no triple can mix an element of `L = {b[0]..b[3t]}` with an element of `{b[3t+2]..}` - their difference exceeds `k`. The `3t+1` elements of `L` must therefore be covered by triples drawn from `L` plus at most the single helper `b[3t+1]`. If `g` triples cover all of `L`, they use `3g` slots, of which at most one is the helper, so `3g` is `3t+1` or `3t+2` - neither divisible by 3. That is impossible, so no valid split exists and `[]` is correct. Conversely, when every consecutive triple passes, the collected triples are themselves a valid split.

## Complexity

- **Time:** `O(n log n)` - dominated by sorting; the scan is linear.
- **Space:** `O(n)` for the output (the sort can be in place).

## Edge cases

- `n = 3`: a single triple, returned or rejected.
- `k` very large: any grouping of the sorted triples passes.
- Duplicates: difference 0, always within `k`.
- A failing triple anywhere means `[]` - never return a partial answer.
- `n` is guaranteed to be a multiple of 3 and at least 3, so no incomplete triple is ever formed.
