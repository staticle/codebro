Count the choice sequences that turn `val = 1` into `k`, where each of the `n <= 19` elements is multiplied into, divided out of, or skipped against `val`. Brute force is `3^19`, about `1.1` billion paths - too many. The saving grace is that `nums[i] <= 6`, so every intermediate value is a fraction whose numerator and denominator only involve the primes `2`, `3`, and `5`. Many different choice prefixes land on the same reduced fraction, and those states can be merged.

## The key observation

Represent the current value as a reduced fraction `p/q` (divide both by their gcd after each multiply or divide). Two prefixes that reach the same `(i, p, q)` have identical futures, so memoize the answer per state. Because the primes are limited, `p` and `q` stay bounded: each `nums[i]` contributes at most a factor of `6`, so after `19` steps the reduced fraction components live in a small set, and the memo collapses the exponential tree into a polynomial one.

## Approach

DFS over index `i` with state `(p, q)`. At `i === n`, return `1` iff `p === k && q === 1`, else `0`. Otherwise try three actions and sum: skip (`p, q` unchanged), multiply (`p*x`, reduced by `gcd(p*x, q)`), and divide (`q*x`, reduced by `gcd(p, q*x)`). Cache results by the key `(i, p, q)`. Start from `dfs(0, 1, 1)`.

```text
memo = {}
dfs(i, p, q):
    if i == n: return (p == k and q == 1) ? 1 : 0
    if (i, p, q) in memo: return memo[(i, p, q)]
    res = dfs(i + 1, p, q)                       # skip
    g1 = gcd(p * nums[i], q)
    res += dfs(i + 1, p * nums[i] / g1, q / g1)  # multiply
    g2 = gcd(p, q * nums[i])
    res += dfs(i + 1, p / g2, q * nums[i] / g2)  # divide
    memo[(i, p, q)] = res
    return res
```

## Complexity

- **Time:** `O(n * S)` where `S` is the number of reachable reduced-fraction states per index - small in practice because `nums[i] <= 6` confines `p` and `q` to products of `2`, `3`, `5`.
- **Space:** `O(n * S)` for the memo.

## Edge cases

- `nums = [1,5], k = 1`: three sequences - processing `1` never changes the value (skip, multiply, or divide by `1`), and `5` must be skipped; `3 * 1 = 3`.
- `k = 1` with nontrivial cancellation, e.g. `[4,6,3]`: multiply-then-divide chains that reduce to `1` count as long as the final fraction is exactly `k/1`.
- Exact rational arithmetic matters: `2/4` reduces to `1/2`, never integer division.
- `nums[i] = 1`: multiply and divide are distinct actions with identical effects, so both count separately.