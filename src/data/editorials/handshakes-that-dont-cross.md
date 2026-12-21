An even number of people stand around a circle, and everyone shakes exactly one hand, so there are $n/2$ handshakes. We count the pairings in which no two handshake chords cross, modulo $10^9 + 7$, for even $n$ up to 1000. Enumerating pairings is hopeless - there are $(n-1)!!$ of them - so the naive trap is trying to simulate or filter them. The structure to exploit is that the first chord splits the circle into independent arcs.

## The key observation

Pick one person, say person 0, and let them shake hands with person $j$. The chord $(0, j)$ cuts the circle into two arcs containing $j - 1$ and $n - j - 1$ people. No other handshake may cross $(0,j)$, so each arc must be matched entirely within itself, and each arc must therefore have an even number of people. Both sides are otherwise independent, which gives the Catalan-style recurrence.

## Approach

Memoize a function `ways(i)` - the number of non-crossing matchings of `i` people on a circle:

1. If `i < 2`, return 1 (the empty matching).
2. For each even `l` from 0 to `i - 2`, let `r = i - l - 2`; both arcs are even. Add `ways(l) * ways(r)`.
3. Take the result modulo $10^9 + 7$ and cache it.

```text
dfs(i):
    if i < 2: return 1
    if cached: return cache[i]
    ans = 0
    for l in 0, 2, 4, ..., i - 2:
        r = i - l - 2
        ans = (ans + dfs(l) * dfs(r)) mod (1e9 + 7)
    cache[i] = ans
    return ans

return dfs(numPeople)
```

Every non-crossing matching has exactly one partner for person 0, so it belongs to exactly one term of the sum: the arc sizes on either side of that chord determine `l` and `r`, and the matching restricted to each arc is itself a non-crossing matching counted by `ways`. Conversely, combining the chord with any pair of non-crossing matchings on the two arcs produces a valid non-crossing matching, because handshakes inside an arc cannot cross the chord or each other. This is a bijection, so the recurrence is exact. With `ways(0) = ways(1) = 1`, `dfs(n)` is the Catalan number $C_{n/2}$.

## Complexity

- **Time:** $O(n^2)$ - there are $n/2 + 1$ even states, and state `i` tries $i/2$ splits.
- **Space:** $O(n)$ for the cache and recursion depth.

## Edge cases

- `numPeople = 2`: one handshake, answer 1.
- `numPeople = 4`: answer 2.
- `numPeople = 6`: answer 5, matching the example.
- Odd subproblem sizes are never reached for even input, and the base case `i = 1` covers them anyway.
- Modulo is applied per addition; Python has arbitrary precision, and the C++ reference multiplies with `1LL` to avoid overflow.
- `numPeople = 1000`: the answer is Catalan(500) modulo $10^9 + 7$, computed without overflow.
