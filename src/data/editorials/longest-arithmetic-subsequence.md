Given an integer array `nums`, return the length of the longest arithmetic subsequence: a subsequence whose consecutive differences are all equal. Here $2 \le n \le 1500$, but the values themselves are small, $0 \le nums[i] \le 500$. Enumerating subsequences is $2^n$, and even the common greedy idea - fix a difference and take every matching element - is wrong, because skipping an element now may allow two matches later. The reference instead does dynamic programming keyed by both the ending index and the difference.

## The key observation

Every arithmetic subsequence is determined by its last index and its common difference. Because values lie in $[0, 500]$, every difference lies in $[-500, 500]$ - only 1001 possibilities - so differences can index an array directly after shifting by 500.

## Approach

Let `f[i][d + 500]` be the best number of extensions of an arithmetic subsequence that ends at index `i` with common difference `d`:

1. For each pair `k < i`, compute `d = nums[i] - nums[k]`.
2. Appending `nums[i]` to the best subsequence ending at `k` with the same difference gives `f[k][d] + 1`; keep the maximum in `f[i][d]`.
3. Track the global maximum `ans`.
4. Return `ans + 1`: `f` counts the links between elements, and a subsequence with `t` links has `t + 1` elements.

```text
f[i][d + 500] = 0 for all i, d
ans = 0
for i in 1..n-1:
    for k in 0..i-1:
        d = nums[i] - nums[k]
        f[i][d + 500] = max(f[i][d + 500], f[k][d + 500] + 1)
        ans = max(ans, f[i][d + 500])
return ans + 1
```

The invariant is that after processing index `i`, `f[i][d + 500]` is the maximum number of links in an arithmetic subsequence ending at `i` with difference `d`. It holds by induction: any such subsequence with at least two elements has a previous element at some `k < i` with the same difference, and the inner loop considers every such `k`, extending the best chain ending there. Conversely, each update extends a real subsequence, so no value in `f` overcounts. Since `ans` takes the maximum over all endpoints and differences, `ans + 1` is the longest possible length.

## Complexity

- **Time:** $O(n^2)$ - one pass over all ordered index pairs.
- **Space:** $O(n \cdot 1001)$ for the table, independent of the value magnitude.

## Edge cases

- `n = 2`: the pair always forms an arithmetic subsequence, so the answer is $2$.
- All elements equal: the difference is $0$ and the whole array qualifies, giving $n$.
- Differences exactly $-500$ or $500$: the $+500$ shift maps them to $0$ and $1000$, both inside the table.
- Repeated values: `f[k][d]` already holds the best chain ending at the earlier occurrence, so duplicates are handled naturally.
- A plateau followed by a jump: only subsequences with a constant difference are extended, so mixed differences never combine.
- Larger values would make the difference-indexed table impractical - the small value bound is what makes it work.
