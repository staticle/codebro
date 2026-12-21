We must split `n` (`4 <= n <= 10^5`) into exactly `k` (`2 <= k <= 5`) positive integers whose product is `n`, minimizing the difference between the largest and smallest factor, and any factor order is acceptable. The trap is brute force: enumerating candidate k-tuples directly is up to $n^{k-1}$ possibilities, astronomically beyond the limits, so the search must be confined to factorizations - every intermediate factor must be a divisor of the remaining product.

## Approach

Precompute all divisors with a sieve: for each `i` from `1` upward, append `i` to every multiple `j`, so `g[v]` ends up as the list of divisors of `v` in `O(V log V)` time. Then search with a DFS over factor choices. A state `(i, x, mi, mx)` means "place `i` more factors whose product is `x`, with `mi`/`mx` the minimum and maximum factor placed so far". Each step picks a factor `y` from `g[x]` - every divisor of `x` is a legal next factor - and recurses on `x // y` while updating the bounds. When `i` reaches `0`, the leftover `x` is itself the final factor; compare `max(mx, x) - min(mi, x)` against the best and keep the path. The search starts at `dfs(k - 1, n, +inf, 0)`: choose `k - 1` factors, and the remainder is the k-th.

```text
g[v] = divisors of v, built by sieve over multiples

dfs(i, x, mi, mx):
    if i == 0:
        d = max(mx, x) - min(mi, x)
        if d < best:
            best = d
            ans = current path with x appended
        return
    for y in g[x]:
        dfs(i - 1, x / y, min(mi, y), max(mx, y))
```

Correctness: every DFS leaf is a valid decomposition - the factors are positive divisors, the product telescopes to `n` because each step divides `x` by `y`, and exactly `k` factors are placed. Conversely every ordered decomposition is visited, since each level tries every factor of the remaining product. The spread depends only on the multiset of factors, so the minimum over ordered factorizations equals the minimum over all decompositions, and strict `<` keeps the first best found. A decomposition always exists - `1` divides every `x`, so `k - 1` ones plus `n` works - which means the search never dead-ends.

## Complexity

- **Time:** sieve `O(V log V)` with `V = 10^5`; the DFS branches by the divisor count of the remaining value, and no value below `10^5` has more than `128` divisors, so with `k <= 5` the tree stays small.
- **Space:** `O(V)` for the divisor lists plus `O(k)` recursion depth.

## Edge cases

- `k = 2`: the search finds the divisor pair nearest $\sqrt{n}$; `n = 100` gives `[10, 10]` with difference `0`.
- Repeated factors are allowed: `44` with `k = 3` gives `[2, 2, 11]`.
- Factor `1` is always available, guaranteeing both termination and a fallback decomposition.
- Primes never occur: the constraint `k < d(n)` excludes them since `d(p) = 2 <= k`.
- Output order is arbitrary; the reference returns factors in the order they were chosen.
