With $n \le 12$ there are up to $12! \approx 4.8 \cdot 10^8$ permutations of $[1..n]$ - too many to enumerate, but small enough for subset states: $2^{12} = 4096$ masks. The self-divisible condition is local: position $i$ only cares whether the value placed there is coprime with $i$. The trap is to treat this as a bipartite matching count or to permute values without remembering which ones were already used.

## Approach

Fill positions left to right. Let `mask` be the set of values already placed (bit $j$ for value $j$). The number of placed values is `popcount(mask)`, so the next position is `i = popcount(mask) + 1` - the position is determined by the mask, which is why memoizing on the mask alone is valid. `dfs(mask)` counts valid completions of positions $i \ldots n$: try every unused value $j$ with $\gcd(i, j) = 1$, place it, and recurse on `mask | (1 << j)`. The empty mask starts at position 1, and position $n+1$ is the base case: one complete permutation. The Python reference uses `@cache`, Java an `Integer[]` of size $2^{n+1}$, C++ an array initialized to $-1$.

```text
dfs(mask):
    i = popcount(mask) + 1
    if i > n: return 1
    if memo[mask] is known: return memo[mask]
    total = 0
    for j in 1..n:
        if bit j of mask is 0 and gcd(i, j) == 1:
            total += dfs(mask | (1 << j))
    memo[mask] = total
    return total

return dfs(0)
```

The invariant is that `dfs(mask)` equals the number of ways to fill the remaining positions given that the values in `mask` occupy the first `popcount(mask)` positions in some valid order. The base case is the empty remainder (one way). For the step, position $i$ must receive an unused $j$ coprime with $i$; each choice leads to a disjoint set of completions counted by the recursive call, so summing is exact. Memoization is safe because $i$ is a function of `mask`. Values equal to $i$ (for $i > 1$) are never allowed since $\gcd(i,i) = i > 1$, while position 1 accepts everything.

## Complexity

- **Time:** $O(n \cdot 2^n)$ - at most $2^n$ masks, each trying $n$ values.
- **Space:** $O(2^n)$ for the memo table plus $O(n)$ recursion depth.

## Edge cases

- $n = 1$: the only permutation is $[1]$, and $\gcd(1,1) = 1$ - answer 1.
- $n = 2$: only $[2,1]$ works - answer 1.
- $n = 3$: the valid permutations are $[1,3,2]$, $[3,1,2]$, $[2,3,1]$ - answer 3.
- The answer is at most $n! < 2^{31}$ for $n \le 12$, so a 32-bit return type suffices.
- Bit 0 of the mask is never set; values use bits $1..n$, so the Java array is sized $2^{n+1}$ defensively.
