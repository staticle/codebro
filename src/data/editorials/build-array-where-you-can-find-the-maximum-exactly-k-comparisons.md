Count arrays `arr` of exactly `n` integers, each in $[1, m]$, whose `search_cost` equals `k`. The cost comes from the scan shown in the figure: keep a running maximum, and increment the cost each time an element is strictly greater than everything before it. Return the count modulo $10^9 + 7$.

The naive trap is enumerating all $m^n$ arrays - hopeless at these bounds. The constraint that matters is that the cost only depends on the record values: the running maximum is all the scan remembers, so the state can be compressed to (length, cost, current maximum), at most $50 \times 51 \times 100$ states.

## The key observation

`search_cost` is the number of prefix maxima: index 0 always counts, and index $i > 0$ counts exactly when `arr[i]` exceeds the maximum of `arr[0..i-1]`. When appending a value $v$ to a prefix whose maximum is $j$:

- $v \le j$: the maximum stays $j$ and the cost is unchanged - there are $j$ such values.
- $v > j$: the maximum becomes $v$ and the cost grows by one - and since the new maximum is $v$, the appended value must equal the new maximum.

So a record-breaking append is fully described by the new maximum.

## Approach

Let `dp[i][c][j]` be the number of length-`i` arrays with cost `c` and maximum exactly `j`.

1. Base case: a length-1 array `[j]` has one record and maximum `j`, so `dp[1][1][j] = 1` for every `j`.
2. For each length `i`, cost `c`, and maximum `j`, either keep the maximum (`dp[i-1][c][j] * j` choices for the last element) or set a new record (`sum of dp[i-1][c-1][v]` for `v < j`).
3. The answer sums `dp[n][k][j]` over all maxima `j`.

The reference also short-circuits `k == 0` to zero, since a non-empty array always has at least one prefix maximum, and bounds `c` by `min(k, i)` because cost cannot exceed the length.

```text
if k == 0: return 0
for j = 1..m: dp[1][1][j] = 1
for i = 2..n:
    for c = 1..min(k, i):
        for j = 1..m:
            dp[i][c][j] = dp[i-1][c][j] * j
            for v = 1..j-1:
                dp[i][c][j] += dp[i-1][c-1][v]
            dp[i][c][j] %= MOD
return sum(dp[n][k][j] for j = 1..m) % MOD
```

Every length-`i` array has a unique length-`(i-1)` prefix, so the transition partitions all arrays by whether the last element ties/undercuts the prefix maximum or sets a new one. By induction `dp[i][c][j]` counts exactly the arrays with cost `c` and maximum `j`, and the final sum covers every possible maximum, so it counts exactly the requested arrays.

## Complexity

- **Time:** $O(n \cdot k \cdot m^2)$ - three state loops plus the inner loop over smaller maxima. A prefix sum over `v` would make it $O(n k m)$, but the reference keeps the direct sum.
- **Space:** $O(n \cdot k \cdot m)$ for the 3D table.

## Edge cases

- `k == 0`: impossible for a non-empty array, returns `0`.
- `k > n`: no array can have more records than elements, so the table stays zero and the answer is `0` (example 2).
- `m == 1`: the only array is all ones with cost 1, so the answer is 1 when `k == 1` and 0 otherwise (example 3).
- `n == 1`: the answer is `m` when `k == 1`, else `0`.
- `k > m`: records strictly increase within $[1, m]$, so at most `m` exist; the DP naturally yields zero.
- Large counts: every addition is reduced modulo $10^9 + 7$, and the C++ version multiplies in 64-bit to avoid overflow.
