A split of the binary array is valid when every piece contains exactly one `1`. The number of possible cut sets is exponential, so enumerating splits is the naive trap; with `n` up to $10^5$ the count must also be accumulated modulo $10^9+7$. What matters is that a `1` fixes almost everything: a piece may not contain two of them.

## The key observation

Every good piece contains exactly one `1`, so between two consecutive `1`s there is exactly one cut, and it must lie in the zero run separating them. If the `1`s sit at positions $p_1 < p_2 < \dots < p_k$, the cut between $p_t$ and $p_{t+1}$ can be after any index from $p_t$ to $p_{t+1}-1$ - that is $p_{t+1} - p_t$ choices. The choices in different gaps are independent, so the answer is the product of the gaps. Zeros before the first `1` or after the last one never create choices.

## Approach

Scan the array, remembering the position `last` of the most recent `1`. Each time a new `1` appears at `i`, multiply the running answer by `i - last` (when a previous `1` exists) and update `last`. If no `1` is ever seen, no split is possible and the answer is 0.

```text
ans = 1
last = -1
for i, v in nums:
    if v == 0: continue
    if last >= 0: ans = ans * (i - last) % MOD
    last = i
return last == -1 ? 0 : ans
```

The invariant is that after processing a prefix ending at the latest `1` seen, `ans` equals the product of the gaps between consecutive `1`s in that prefix - the number of valid cut choices for them - and `last` is the final `1`'s position. When a new `1` arrives at `i`, exactly the new gap contributes `i - last` independent choices, so multiplying preserves the invariant. Each valid split maps to exactly one cut per gap, and each such cut set produces pieces with one `1` apiece, so the product counts splits bijectively.

## Complexity

- **Time:** `O(n)` - one pass, constant work per element.
- **Space:** `O(1)` beyond the answer.

## Edge cases

- No `1` at all: return 0; the array cannot be partitioned into pieces each containing one.
- Exactly one `1`: one piece, one split, product is 1.
- All ones: every gap is 1, so the answer is 1 - cuts are forced between adjacent ones.
- Leading or trailing zeros: they join the first or last piece and add no factor.
- Large arrays: the product is reduced modulo $10^9+7$ at every step, so it never overflows.
- `[0, 1, 0]`: single `1`, answer 1.
