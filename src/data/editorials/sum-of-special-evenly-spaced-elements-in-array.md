Each query `[x, y]` asks for the sum of `nums[j]` over every `j >= x` with `j - x` divisible by `y`, modulo $10^9 + 7$. There are up to $1.5 \cdot 10^5$ queries over an array of $5 \cdot 10^4$ elements. Walking each progression directly costs $O(n/y)$ per query: cheap for large `y`, but it degenerates to $O(nq) \approx 7.5 \cdot 10^9$ when many queries use `y = 1` - the naive trap. The standard fix is a split at $\sqrt{n}$: precompute the expensive small steps, run the cheap large steps on demand.

## The key observation

If $y > \sqrt{n}$, a progression has fewer than $\sqrt{n}$ terms, so brute force is cheap. If $y \le \sqrt{n}$, there are only about $\sqrt{n}$ possible steps, so every starting position for every small step can be precomputed once.

## Approach

- Let `m = floor(sqrt(n))`.
- For each step `i` from 1 to `m`, fill a suffix table from right to left: `suf[i][j] = nums[j] + suf[i][j+i]`, using a sentinel column `n` holding 0 and clamping with `min(n, j+i)`.
- Answer each query: if `y <= m`, return `suf[y][x] % MOD`; otherwise sum `nums[x], nums[x+y], ...` directly and reduce modulo `MOD`.

```text
m = floor(sqrt(n))
for i = 1 to m:
    suf[i][n] = 0
    for j = n-1 down to 0:
        suf[i][j] = suf[i][min(n, j + i)] + nums[j]
ans = []
for (x, y) in queries:
    if y <= m:
        ans.push(suf[y][x] % MOD)
    else:
        total = 0
        for j = x; j < n; j += y:
            total += nums[j]
        ans.push(total % MOD)
return ans
```

By downward induction, `suf[i][j]` is exactly the sum of `nums` over the progression `j, j+i, j+2i, ...` while indices stay below `n`: the base case is the sentinel zero, and the recurrence adds `nums[j]` to the same progression started at `j+i`. The small-step branch therefore returns the requested sum. For `y > m` the loop enumerates exactly the same index set, so the large-step branch is correct as well. Reducing the total modulo $10^9 + 7$ at the end is safe because addition is associative and only the residue is required.

## Complexity

- **Time:** $O(n\sqrt{n})$ to build the tables, plus $O(1)$ per small-step query and $O(n/y) < O(\sqrt{n})$ per large-step query - $O((n + q)\sqrt{n})$ worst case.
- **Space:** $O(n\sqrt{n})$ for the $(m+1) \times (n+1)$ table.

## Edge cases

- `y >= n`: the progression is just `nums[x]`.
- `x = n-1`: a single term.
- `y = 1`: the suffix starting at `x`, answered in $O(1)$ from the table.
- All values zero: every answer is 0.
- Values up to $10^9$ with many terms: partial sums exceed 32 bits, so reduce modulo (or use 64-bit) before returning.
- `n = 1`: `m = 1` and the single query is answered from the table.
