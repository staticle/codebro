The power of a subsequence is the minimum absolute difference between any two of its elements, and you must sum the powers over all length-`k` subsequences, modulo `10^9 + 7`. With `n <= 50` there are up to `C(50,25)` - over a hundred trillion - subsequences, so enumeration is hopeless even though `n` is small. The saving structure is that only the closest pair matters.

## The key observation

Sort `nums`. For any three chosen values `a < b < c`, both `b - a` and `c - b` are strictly smaller than `c - a`, so the minimum pairwise difference in a selection is always achieved by two consecutive elements of the sorted selection. The power is therefore the minimum gap between consecutive picks, and a left-to-right scan only needs the last pick and the smallest gap seen so far.

## Approach

The reference runs a memoized `dfs(i, j, k, mi)`: choose from `nums[i:]`, where `j` is the index of the last picked element (`n` if none yet), `k` is how many picks remain, and `mi` is the minimum gap so far (`inf` until two elements are picked). Each state either skips `i` or takes it: the first pick leaves `mi` alone, later picks fold in the gap to the previous pick. States that run out of elements return `mi` only when all picks are done, and branches with fewer than `k` elements left are pruned outright.

```text
sort(nums)
memo = {}
dfs(i, j, k, mi):
    if i == n: return k == 0 ? mi : 0
    if n - i < k: return 0
    if (i, j, k, mi) in memo: return memo[(i, j, k, mi)]
    ans = dfs(i + 1, j, k, mi)                    # skip i
    if j == n:                                    # first pick, no gap yet
        ans += dfs(i + 1, i, k - 1, mi)
    else:
        ans += dfs(i + 1, i, k - 1, min(mi, nums[i] - nums[j]))
    memo[(i, j, k, mi)] = ans % MOD
    return memo[(i, j, k, mi)]
return dfs(0, n, k, inf)
```

By induction on the remaining elements, `dfs` returns the sum of powers over all ways to complete the current selection to exactly `k` picks from `nums[i:]`. The summary `(j, mi)` is sufficient: the power of a completed selection is the minimum of `mi` and the gaps among future picks, and every future gap only depends on the last picked value. The skip and take branches are disjoint and cover every subsequence, the pruning only removes branches that cannot reach `k` picks, and the base case returns the finished power. Sorting is what makes consecutive gaps enough.

## Complexity

- **Time:** at most `O(n^2 * k * G)` memo states, where `G <= n(n-1)/2` is the number of distinct pairwise gaps - `O(n^4 k)` as a worst-case bound. The `n - i < k` pruning leaves far fewer reachable states in practice, and each state does `O(1)` work.
- **Space:** `O(states)` for the memo table plus `O(k)` recursion depth.

## Edge cases

- Duplicate values: a gap of `0` makes the power `0`, and those subsequences still contribute nothing rather than being dropped.
- `k = 2`: the power is just the difference of the pair.
- `k = n`: only the full set is summed.
- Negative values: sorting handles them, and gaps are computed between adjacent sorted values.
- `mi` is `inf` only while fewer than two elements are picked; since `k >= 2`, a completed selection always has a finite power.
- The modulo applies at every state, so sums never overflow the final representation.
