Count permutations of $0..n$ whose adjacent comparisons follow a pattern of `I` and `D`. The naive approach enumerates $(n+1)!$ permutations, hopeless at $n = 200$. The structure that makes it tractable is that only relative order matters, so we can build the permutation left to right and track the rank of the last element among the elements used so far.

## The key observation

Let `f[i][j]` be the number of ways to arrange the first `i+1` elements into a valid prefix whose last element has rank `j` (0-based among those `i+1` elements). When we append the next element with rank `j` among `i+2` elements, the old last element's rank becomes `k` if `k < j` and `k+1` otherwise. For `s[i] = 'D'` we need old last > new last, which happens exactly when `k >= j`; for `'I'` we need `k < j`.

## Approach

- Start with `f[0][0] = 1` - one prefix of length 1.
- For each pattern character `s[i-1]`, filling row `i` from row `i-1`:
- If it is `'D'`, set `f[i][j] = sum(f[i-1][k] for k in j..i-1)` for every `j` in `0..i`.
- If it is `'I'`, set `f[i][j] = sum(f[i-1][k] for k in 0..j-1)`.
- Sum the final row modulo $10^9+7$.

```text
f[0][0] = 1
for i in 1..n:
    for j in 0..i:
        if s[i-1] == 'D':
            f[i][j] = sum(f[i-1][k] for k in j..i-1) % mod
        else:
            f[i][j] = sum(f[i-1][k] for k in 0..j-1) % mod
return sum(f[n][j] for j in 0..n) % mod
```

Each permutation corresponds to exactly one sequence of ranks - the rank of the new last element at each step - so counting rank sequences counts permutations. The transition is exactly the condition on the adjacent comparison after the rank shift, so by induction `f[i][j]` counts all valid prefixes of length `i+1` ending with rank `j`. Every valid full permutation ends in some rank, and the final sum covers them all without overlap. The `D` sum starts at `j` because an old rank `k >= j` shifts to at least `j+1`, while the `I` sum stops before `j`.

## Complexity

- **Time:** `O(n^3)` - `O(n^2)` states with an `O(n)` sum each; `n = 200` is about 8 million operations. Prefix sums would give `O(n^2)`.
- **Space:** `O(n^2)` for the table.

## Edge cases

- `n = 1`: `"I"` and `"D"` each give exactly one permutation.
- All `'I'`: exactly one permutation, the increasing one; the same for all `'D'`.
- The modulus is applied on every addition; `"DID"` gives `5`, matching the example.
- Ranks are always within `0..i`, so no out-of-range access occurs.
