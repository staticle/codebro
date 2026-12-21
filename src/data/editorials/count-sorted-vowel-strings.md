Count the length-$n$ strings over the five vowels that are lexicographically sorted - each character is at least as large as the one before it. $n$ is at most 50, so brute-force enumeration of $5^n$ strings is hopeless; the naive trap is generating strings rather than counting structures.

## The key observation

A sorted string is completely determined by how many of each vowel it contains: once the counts are chosen, the string is forced (`a`s, then `e`s, and so on). Equivalently, while building left to right, the only state needed is the last vowel used, since the next vowel's index must be at least that. The state space is tiny: $n \times 5$.

## Approach

Memoize a recursion `dfs(i, j)`: the number of ways to fill positions $i$ through $n-1$ when the next character must have index at least $j$.

1. If $i = n$, one complete string exists - return 1.
2. Otherwise sum `dfs(i+1, k)` over $k \in [j, 5)$.
3. Cache by $(i, j)$; the same state is reached by many prefixes.

```text
def dfs(i, j):
    if i == n: return 1
    if (i, j) cached: return cache[i, j]
    total = 0
    for k in j .. 4:
        total += dfs(i+1, k)
    cache[i, j] = total
    return total
return dfs(0, 0)
```

Each call chooses the next character's index from the allowed suffix of vowels, and the allowed range only shrinks as the string grows, so every path from the root spells a nondecreasing sequence - and every sorted string corresponds to exactly one path, since its characters are fixed position by position. The recursion therefore counts sorted strings exactly once each. Memoization does not change the count: states with identical $(i, j)$ have identical continuations, so sharing their result is sound. As a check, the closed form is the stars-and-bars count $\binom{n+4}{4}$ - distributing $n$ positions among 5 vowels.

## Complexity

- **Time:** $O(n \cdot 5 \cdot 5)$ - at most $5n$ states, each trying at most 5 successors.
- **Space:** $O(n \cdot 5)$ for the cache plus $O(n)$ recursion depth.

## Edge cases

- $n = 1$: five strings, `a`, `e`, `i`, `o`, `u`.
- $n = 50$: the count is $\binom{54}{4} = 316251$, well inside a 32-bit integer.
- Reaching the last vowel: only `u` can follow, handled by the loop range.
- $j$ starts at 0, allowing every vowel for the first character.
