Given `nums` and two lengths, we must choose one subarray of length `firstLen` and one of length `secondLen`, non-overlapping and in either order, maximizing their total sum. With `nums.length` up to 1000, checking every pair of start positions is $O(n^2)$ - acceptable but wasteful - and a greedy choice of the single best subarray first can block the other. The reference makes one linear sweep per order using prefix sums.

## Approach

Build prefix sums `s`, so the sum of `[l, r)` is `s[r] - s[l]`. Handle the two orders separately with the same routine:

1. In the pass for order `(A, B)`, walk the split point `i` from `A` to `n - B`.
2. Maintain `t`, the best sum of an `A`-length subarray ending at or before `i` - update it with `s[i] - s[i - A]`.
3. The `B`-length subarray occupies `[i, i + B)`, so the candidate is `t + s[i + B] - s[i]`.
4. Repeat with the lengths swapped, and return the best candidate.

```text
s = prefix sums of nums
ans = 0
for (A, B) in [(firstLen, secondLen), (secondLen, firstLen)]:
    t = 0
    for i = A while i + B <= n:
        t = max(t, s[i] - s[i - A])
        ans = max(ans, t + s[i + B] - s[i])
return ans
```

For a fixed split `i`, `t` is the best `A`-block lying entirely before `i`, while the `B`-block is exactly `[i, i + B)`; the two cannot overlap because the first ends at `i` at the latest. Conversely, any non-overlapping pair with `A` before `B` has the `B` block starting at some `i`, and its `A` block is one of the blocks considered by `t` at that moment. So the pass covers every feasible pair in that order (and at least the best one), and the two passes cover both orders. The maximum over all candidates is therefore the maximum over all valid choices.

## Complexity

- **Time:** $O(n)$ - two linear sweeps after an $O(n)$ prefix construction.
- **Space:** $O(n)$ for the prefix sums; $O(1)$ extra for the sweep.

## Edge cases

- `firstLen + secondLen == n`: the two blocks must tile the array, and the two passes compare the only two ways to cut it.
- Adjacent blocks: allowed - only overlap is forbidden - and the split point `i` handles them.
- All zeros: every candidate is $0$.
- One length equal to 1: the sweep is unchanged.
- The better arrangement is `secondLen` first: only the second pass finds it, which is why both orders are run.
