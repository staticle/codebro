Each operation removes one element from `nums`, which contains only `1`, `2` and `3`; minimize removals so the rest is non-decreasing. The kept elements must form `1*2*3*`, so the answer is `n` minus the longest subsequence of that shape. With `n <= 100`, splitting at two points and counting is $O(n^2)$ and passes, but the follow-up asks for `O(n)`, and the reference is a three-state DP that runs in linear time. The naive traps are sorting (only removals are allowed) and a per-element greedy that keeps too much.

## Approach

`f[j]` is the minimum number of deletions after the processed prefix when the DP is in phase `j` (0-based): every kept element so far is in a group at most `j + 1`, the kept sequence is non-decreasing, and the phase pointer has committed to never keep a value below `j + 1` again. The pointer may only move forward, and moving it is free. For an element `x`:

- if `x == j + 1`, it can be kept in phase `j` at no cost;
- otherwise, in phase `j` it must be deleted, costing one.

Taking the minimum over all previous phases `p <= j` gives the uniform transition below. The pointer may start and end anywhere, so the table starts at zeros and the answer is `min(f)`.

```text
f = [0, 0, 0]
for x in nums:
    g = [0, 0, 0]
    g[0] = f[0] + (x != 1)
    g[1] = min(f[0], f[1]) + (x != 2)
    g[2] = min(f[0], f[1], f[2]) + (x != 3)
    f = g
return min(f)
```

Invariant: after a prefix, `f[j]` is the minimum deletions over all ways to keep a non-decreasing subsequence whose values are all at most `j + 1`, with the pointer at `j` (so no value below `j + 1` will be kept later). For the next element `x`, a path may advance the pointer from any `p <= j` to `j` for free, and then either keep `x` - possible only when `x == j + 1`, since `x` must equal the next allowed value - or delete it for one deletion. That is exactly the recurrence. A final kept subsequence `1^a 2^b 3^c` corresponds to a path ending in phase 2 with cost `n - (a + b + c)`, and every path's kept elements are non-decreasing, so minimizing over end phases gives `n` minus the longest `1*2*3*` subsequence, which is the minimum number of removals.

## Complexity

- **Time:** `O(n)` - three constant-time transitions per element.
- **Space:** `O(1)` - two arrays of three integers.

## Edge cases

- Already non-decreasing (e.g. `[2,2,2,2,3,3]`): 0.
- Strictly decreasing (e.g. `[3,2,1]`): 2, keeping a single element.
- All equal: 0, the whole array is kept.
- `n = 1`: 0.
- Alternating values like `[2,1,3,2,1]`: 3, the DP finds the best `1*2*3*` shape.
- Duplicates within a group: keeping equal values is allowed, since non-decreasing permits equality.
