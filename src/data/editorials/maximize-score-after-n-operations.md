At most $14$ numbers are paired up into $n$ operations; operation $i$ (1-indexed) scores $i \cdot \gcd(x,y)$ for the chosen pair. Trying every pairing in every order is enormous. The key structural fact is that the multiplier of a pair depends only on how many pairs were taken before it, not on which ones, so the order inside a chosen pairing can be normalized: the set of used elements is a sufficient state.

## Approach

Let $m = 2n$. Precompute `g[i][j] = gcd(nums[i], nums[j])` for all pairs. Then run a bitmask DP where `f[mask]` is the best score obtainable using exactly the elements in `mask`, with operations numbered $1$ through $\text{popcount}(mask)/2$. Only masks of even size are meaningful.

For an even mask with $c$ elements, the last operation performed on it uses some pair $i < j$ from the mask and earns $(c/2) \cdot g[i][j]$; everything before that is an optimal solution on the mask without $i$ and $j$. So:

```text
f[0] = 0
for mask in 0 .. (1 << m) - 1:
    c = popcount(mask)
    if c is even:
        for i < j both in mask:
            f[mask] = max(f[mask], f[mask ^ (1 << i) ^ (1 << j)] + (c / 2) * g[i][j])
return f[(1 << m) - 1]
```

By induction on $c$, `f[mask]` equals the maximum score over all sequences of $c/2$ operations using exactly `mask`. For $c = 0$ it is trivially $0$. For a larger even mask, any sequence has a last pair $(i,j)$ scoring $(c/2) \cdot g[i][j]$, preceded by a sequence on the smaller mask, which is at most `f` of that mask by induction; therefore every sequence is bounded by the transition. Conversely, the optimal prefix followed by that pair achieves the transition's value, so the maximum is exact. The full mask is the answer.

## Complexity

- **Time:** $O(2^m \cdot m^2)$ - every even mask tries all pairs inside it, with $m \le 14$.
- **Space:** $O(2^m + m^2)$ - the DP table and the gcd matrix.

## Edge cases

- $n = 1$ (two numbers): one transition, the answer is their gcd.
- All numbers equal: every gcd is that value and the score is $(1 + \dots + n)$ times it, regardless of pairing.
- Duplicate values at different indices: they are distinct elements of the mask, so both are usable.
- Odd masks are never used as states, but they are visited and skipped by the popcount check.
- Large values: gcds fit comfortably, and the maximum score $28 \cdot 10^6$ fits in 32 bits.
