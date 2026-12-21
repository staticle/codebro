There are `n` unit types and `n - 1` conversion rules `[source, target, factor]`, and now `q` queries `[a, b]` ask how many units of `b` equal one unit of `a`, returned modulo `10^9 + 7` as `p * q^-1` for the reduced fraction `p/q`. The uniqueness guarantee makes the rules a tree rooted at unit 0, so there is exactly one conversion path between any two units. The naive trap is walking that tree separately for every query - `O(n * q)` - and forgetting that the answer is a ratio: converting towards a smaller unit needs division, which modulo a prime means a multiplicative inverse.

## Approach

First compute `res[i]`, the number of units of type `i` equal to one unit of type 0, with a single DFS from 0 exactly as in the easier version: `res[0] = 1`, and each edge multiplies by its factor. Every factor is at most `10^9`, hence nonzero modulo the prime `10^9 + 7`; a product of nonzero residues is nonzero, so every `res[x]` is invertible. A query is then the ratio `res[b] / res[a]`, evaluated as `res[b] * pow(res[a], mod - 2, mod) % mod` via Fermat's little theorem.

```text
dfs(u, product):
    res[u] = product
    for (v, w) in g[u]:
        dfs(v, product * w % mod)

dfs(0, 1)
for (a, b) in queries:
    answer res[b] * pow(res[a], mod - 2, mod) % mod
```

Invariant: `res[x]` is the conversion factor from unit 0 to unit `x`, so one unit of `x` equals `1 / res[x]` units of 0, and `res[y] / res[x]` units of `y`. The modular inverse represents that fraction: since the modulus is prime and `res[a]` is nonzero, `res[a]^(p-2)` is its inverse, and the computed residue equals the rational answer reduced modulo `p`. The problem's coprime `p/q` maps to the same residue because common factors cancel in the field.

## Complexity

- **Time:** `O(n + q log mod)` - one tree traversal plus one modular exponentiation per query.
- **Space:** `O(n)` for the tree, `res` and the answer.

## Edge cases

- `a == b`: `res[b] * inv(res[b]) = 1`.
- `a = 0`: the inverse of 1, so the answer is `res[b]`.
- Factor-1 edges: `res` is unchanged and everything still works.
- Long chains: products wrap modulo the prime, and the inverse is taken of the reduced value.
- No factor is a multiple of the prime (all are at most `10^9`), so no `res[x]` is 0 and every inverse exists.
