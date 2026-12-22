A subsequence is valid when the sum of every adjacent pair is divisible by `k`, and we want the longest one. With `n` up to $10^5$, the naive DP over pairs is $O(n^2)$. The divisibility condition depends only on residues modulo `k`, which shrinks the state space to `k` classes.

## The key observation

If the current element has residue `x`, the previous element must have residue `y = (k - x) mod k`. So a valid subsequence's residues alternate between `x` and `y`. When `x = y` (which happens for `x = 0`, and for `x = k/2` when `k` is even), the sequence stays in one residue class.

## Approach

Let `f[i]` be the longest valid subsequence ending at index `i`, and keep `last[r]`, the most recent index with residue `r`. Processing `x = nums[i] mod k`, extend the best chain ending in `y` when it exists: `f[i] = max(1, f[last[y]] + 1)`.

Keeping only the latest occurrence of each residue is enough because `f` is non-decreasing across occurrences of the same residue: a later occurrence looks up a residue index that is at least as recent, and by induction its `f` is at least as large. So `last[y]` always holds the best chain to extend.

```text
f = [1] * n
last = empty map
ans = 1
for i, v in enumerate(nums):
    x = v mod k
    y = (k - x) mod k
    if y in last:
        f[i] = max(f[i], f[last[y]] + 1)
        ans = max(ans, f[i])
    last[x] = i
return ans
```

By induction on `i`, `f[i]` equals the longest valid subsequence ending at `i`: any valid predecessor has residue `y`, and the latest such index has the largest `f` among them, so extending it is optimal. The answer is the maximum over all endings, and a single element is always valid.

## Complexity

- **Time:** `O(n)` - one pass with constant work per element.
- **Space:** `O(n + k)` for `f` and `last` (`O(k)` if only the best value per residue is stored).

## Edge cases

- `k = 1`: every residue is 0, so the whole array is valid and the answer is `n`.
- One element: the answer is 1.
- `k` even and residue `k/2`: `x = y`, the chain grows within that class.
- Very large values: reduce modulo `k` first; only residues matter.
- All residues complementary in pairs: the chain alternates as long as occurrences allow.
