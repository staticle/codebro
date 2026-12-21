Split `nums` into two ordered groups, putting every element in exactly one group. A partition is great when both group sums are at least `k`; count distinct great partitions modulo $10^9+7$. Two partitions differ when some element changes groups. With up to 1000 elements, the naive enumeration of all $2^n$ assignments is far too large, and the values themselves can be huge, so only subset sums below `k` are worth tracking.

## The key observation

Let $S$ be the total sum. If $S < 2k$, the two group sums cannot both reach `k`, so the answer is zero.

Otherwise consider a partition to be bad if one group has sum less than `k`. Both groups cannot be bad at once, because their sums total $S \ge 2k$. So the bad partitions split into two disjoint families: those where the first group is small, and those where the second group is small. Each family is exactly a subset of elements with sum below `k`.

There are $2^n$ ordered partitions in total. If $B$ is the number of subsets with sum below `k`, the answer is

$$
2^n - 2B \pmod{10^9+7}.
$$

## Approach

Build a knapsack table `f[i][j]` = number of subsets of the first `i` elements with sum exactly `j`, for $0 \le j < k$. Initialize `f[0][0] = 1` and double a running power `ans` for each element. For element `v`:

- Do not take it: `f[i][j] += f[i-1][j]`.
- Take it when `j >= v`: `f[i][j] += f[i-1][j-v]`.

Sums at least `k` are deliberately discarded; they can never belong to a bad group. After the table is filled, subtract twice the sum of the last row.

```text
if sum(nums) < 2*k: return 0
MOD = 1_000_000_007
f[0][0] = 1
ans = 1
for i = 1..n:
    ans = ans * 2 mod MOD
    v = nums[i-1]
    for j = 0..k-1:
        f[i][j] = f[i-1][j]
        if j >= v:
            f[i][j] = (f[i][j] + f[i-1][j-v]) mod MOD
return (ans - 2 * sum(f[n]) + MOD) mod MOD
```

By induction on `i`, `f[i][j]` counts exactly the subsets of the first `i` elements whose sum is `j`: a subset either omits the last element or includes it, and those cases are disjoint. Thus `sum(f[n])` is $B$. The total $2^n$ counts every element's two possible group assignments. Subtracting the two disjoint bad families removes every partition with a group below `k` and no great one, since when $S \ge 2k$ the other group is automatically above `k`. The extra `MOD` keeps the result nonnegative.

## Complexity

- **Time:** $O(nk)$ - one constant-time transition per element and sum.
- **Space:** $O(nk)$ for the reference table; a rolling row would reduce this to $O(k)$.

## Edge cases

- Total sum below $2k$: returns `0` immediately.
- `k = 1`: only the two partitions with an empty group are bad; with positive values and total at least 2, the answer is $2^n - 2$.
- An element at least `k`: it cannot be part of a bad group, so it only doubles the total and has no knapsack transition.
- Duplicate values: they are separate elements, so assignments that swap them count as distinct.
- `n = 1`: the total cannot reach $2k$ for $k \ge 1$, so the result is `0`.
