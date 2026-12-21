Pairs can be reordered and need not all be used; a chain is a sequence where each pair's right endpoint is strictly less than the next pair's left endpoint. The trap is sorting by left endpoint: with `[[1,100],[2,3],[4,5]]` that picks `[1,100]` first and stops at length 1, while `[2,3] -> [4,5]` has length 2. This is interval scheduling, and the earliest-finishing greedy is optimal.

## Approach

- Sort all pairs by right endpoint ascending.
- Scan them in that order, remembering `pre`, the right endpoint of the last selected pair (starting at negative infinity).
- Select a pair `[a, b]` exactly when `a > pre`, then set `pre = b`.

```text
sort pairs by right endpoint
ans = 0
pre = -infinity
for [a, b] in pairs:
    if pre < a:
        ans += 1
        pre = b
return ans
```

The invariant is that after processing a prefix of the sorted pairs, `ans` is the length of the greedy chain ending at `pre`, and some optimal chain starts with exactly this chain. When the next pair is compatible (`a > pre`), it finishes no later than any other compatible pair, because all later pairs have right endpoints at least as large. Exchanging it for the next pair of an optimal extension therefore never breaks feasibility: its right endpoint is no larger, so the pair after it still starts strictly later. When a pair is incompatible, no chain extending the current one can use it, so skipping it loses nothing. By induction the greedy chain has optimal length.

## Complexity

- **Time:** `O(n log n)` - dominated by the sort; the scan is linear.
- **Space:** `O(1)` extra beyond the sort (or `O(n)` depending on the sort implementation).

## Edge cases

- `n = 1`: one pair, answer `1`.
- Strict inequality: `[[1,2],[2,3]]` cannot chain, since `2 < 2` is false; the answer is `1`.
- Negative endpoints: initialize `pre` to negative infinity (or something below `-1000`), not `0`.
- Already sorted or reverse-sorted input: the sort normalizes it.
- Shared endpoints between different pairs are fine; `pre < a` still enforces strictness.
- An `O(n^2)` DP that sorts by left endpoint and computes a LIS-style table also works for `n <= 1000`, but it is slower and easier to get wrong.
