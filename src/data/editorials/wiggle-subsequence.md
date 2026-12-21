Find the longest subsequence of `nums` whose consecutive differences strictly alternate sign. Elements may be deleted, but order is preserved, and equal neighbours never contribute - a zero difference breaks the wiggle. The naive trap is to read "subsequence" as "subarray" and trim runs in place: since deleting elements is allowed, `[3, 3, 2, 3]` has the wiggle subsequence `[3, 2, 3]` of length 3 even though no contiguous slice wiggles. The constraint `nums.length <= 1000` leaves room for the quadratic dynamic program the reference uses.

## Approach

For each index `i`, keep two lengths of the best wiggle subsequence ending at `i`:

- `f[i]`: the last difference is positive (an "up" ending),
- `g[i]`: the last difference is negative (a "down" ending).

Both start at 1, since a single element has no difference yet. For every earlier index `j < i`:

- if `nums[j] < nums[i]`, an up-step can extend any down-ending sequence at `j`: `f[i] = max(f[i], g[j] + 1)`;
- if `nums[j] > nums[i]`, symmetrically `g[i] = max(g[i], f[j] + 1)`;
- equal values cannot extend either state.

The answer is the maximum of all `f` and `g` values.

```text
f = [1] * n
g = [1] * n
ans = 1
for i in 1..n-1:
    for j in 0..i-1:
        if nums[j] < nums[i]:
            f[i] = max(f[i], g[j] + 1)
        elif nums[j] > nums[i]:
            g[i] = max(g[i], f[j] + 1)
    ans = max(ans, f[i], g[i])
return ans
```

Any wiggle subsequence ending at `i` with an up-step has a previous element `j` with `nums[j] < nums[i]`, and its prefix is down-ending at `j`; it is thus counted by `g[j] + 1`, and conversely every such extension is a valid wiggle. Induction over `i` shows `f[i]` and `g[i]` are exact optima, and the answer is the best over all endpoints. A strictly increasing pair, for instance, gets `f[i] = g[j] + 1 = 2` from `j = 0`.

The follow-up asks for `O(n)`: tracking only the last direction and length (counting turning points) does it, but the reference solution is the quadratic DP above.

## Complexity

- **Time:** `O(n^2)` for the nested loop.
- **Space:** `O(n)` for the two arrays.

## Edge cases

- One element: returns 1.
- All elements equal: returns 1 - no strict difference exists.
- Strictly increasing (or decreasing): returns 2, the two endpoints.
- Duplicates inside a run: equal pairs are skipped, but the run can still be bridged by a later element.
- Length 2 with equal values: returns 1.
