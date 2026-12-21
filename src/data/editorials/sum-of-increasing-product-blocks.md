Block $i$ is the product of the next $i$ consecutive integers - block 1 is `1`, block 2 is `2 * 3`, block 3 is `4 * 5 * 6` - and $F(n)$ sums the first $n$ blocks modulo $10^9 + 7$. By block 7 the product already exceeds $5.9 \times 10^9$, and block $n$ spans up to $n(n+1)/2 \approx 5 \times 10^5$ integers, so no fixed-width integer can ever hold a true block value; every multiplication must be reduced.

## Approach

Simulate directly. Keep a cursor `k` for the next unused integer; for each block size $i$ from 1 to $n$, multiply the $i$ integers starting at `k`, reducing modulo $10^9 + 7$ after each factor, add the block to the answer modulo, and advance `k` by $i$.

```text
ans = 0
mod = 10^9 + 7
k = 1
for i in 1..n:
    x = 1
    for j in k .. k+i-1:
        x = x * j mod mod
    ans = (ans + x) mod mod
    k += i
return ans
```

The invariant is that `k` always equals one past the last integer consumed by the previous block, so block $i$ multiplies exactly the next $i$ consecutive integers, matching the definition; the total integers consumed after block $i$ is $i(i+1)/2$. Reducing modulo at every step is sound because $(a \cdot b) \bmod m$ and $(a + b) \bmod m$ commute with the final result - the modulus is applied to partial products and to the running sum, never deferred. Each integer is used exactly once across all blocks, since the cursor advances by the block size each time.

## Complexity

- **Time:** $O(n^2)$ multiplications - the blocks consume $n(n+1)/2$ integers, at most about $5 \times 10^5$ for $n = 1000$.
- **Space:** $O(1)$.

## Edge cases

- $n = 1$: only block 1, answer 1.
- Block products blow past 64 bits around block 7 (`5967561600` exceeds $2^{32}$), so fixed-width languages must reduce modulo inside the inner loop; Python's bignums would survive without it but the modular form is uniform.
- The modulus is prime, but no division or inverses are used, so primality plays no role.
- All factors are positive, so no negative-residue handling is needed.
- $n = 1000$ consumes integers up to 500500 - far beyond any 32-bit product, reinforcing the need for per-step reduction.