Given `prices` (1-indexed in the statement), choose a subsequence of indices so that every consecutive pair satisfies `prices[j] - prices[i] == j - i`, and maximize the sum of the chosen prices. `n` is up to `10^5`, so a DP that tries every previous index is `O(n^2)` - the trap. The condition looks like it needs pairwise bookkeeping, but it telescopes into something hashable.

## The key observation

`prices[j] - prices[i] == j - i` is equivalent to `prices[j] - j == prices[i] - i`. So a selection is linear exactly when every chosen index has the same value of `prices[i] - i`. That turns the problem into grouping indices by that key and taking the best group sum.

## Approach

- Iterate with 0-based `i` (the key shifts by one, which does not change the grouping).
- Accumulate `prices[i]` into a counter keyed by `prices[i] - i`.
- Return the maximum accumulated sum.

```text
cnt = empty map
for i, x in enumerate(prices):
    cnt[x - i] += x
return max(cnt.values())
```

If a selection is linear, then for consecutive chosen indices `p_{r-1}, p_r` we have `prices[p_r] - p_r = prices[p_{r-1}] - p_{r-1}`, so by induction the key is constant across the whole selection. Conversely, if all chosen indices share a key `c`, then for consecutive chosen indices the price difference is `(c + p_r) - (c + p_{r-1}) = p_r - p_{r-1}`, exactly the index difference - the selection is linear. Within one key group, every subset listed in increasing order is linear, and all prices are positive, so the best subset is the entire group. The maximum group sum is therefore the answer.

## Complexity

- **Time:** `O(n)` - one pass over `prices`.
- **Space:** `O(n)` for the counter in the worst case.

## Edge cases

- `n = 1`: the single price is the answer.
- All keys distinct: the answer is the largest single price.
- Equal prices at consecutive indices: they share a key and are all summed.
- An arithmetic progression with step 1, e.g. `[5,6,7,8,9]`: one group holds everything, sum `35`.
- Large sums: up to `10^5 * 10^9 = 10^14`, so 64-bit is required in fixed-width languages; the C++ and Java references return `long long`/`long`.
