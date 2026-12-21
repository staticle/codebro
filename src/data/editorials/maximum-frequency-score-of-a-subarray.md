The frequency score of an array is $\sum_v v^{\text{freq}(v)} \bmod (10^9+7)$, and we need its maximum over all subarrays of length exactly `k`. With `n` up to $10^5$ and values up to $10^6$, recomputing the score for each of the $n-k+1$ windows costs $O(k)$ each - $O(nk)$ overall, too slow. The reference slides the window and repairs the score incrementally in $O(\log k)$ per step.

## Approach

Initialize a `Counter` over `nums[:k]` and compute the initial score with modular exponentiation. Then, for each incoming element `b = nums[i]` replacing outgoing `a = nums[i-k]`:

- If `a == b`, the multiset is unchanged - skip.
- Adding `b` when it already occurs `c` times changes $b^c$ to $b^{c+1}$, a delta of $(b-1)\,b^c$; if `c == 0` the delta is just $b$.
- Removing `a` when it occurs `c` times changes $a^c$ to $a^{c-1}$, a delta of $-(a-1)\,a^{c-1}$; if `c == 1` the term disappears, a delta of $-a$.
- Apply both deltas to the running score, reduce modulo, update the counts, and take the maximum.

```text
cnt = Counter(nums[:k])
ans = cur = sum(pow(v, c, MOD) for v, c in cnt.items()) % MOD
for i in k..n-1:
    a, b = nums[i-k], nums[i]
    if a == b: continue
    cur += (b-1) * pow(b, cnt[b], MOD) if cnt[b] else b
    cur -= (a-1) * pow(a, cnt[a]-1, MOD) if cnt[a] > 1 else a
    cur %= MOD
    cnt[b] += 1; cnt[a] -= 1
    ans = max(ans, cur)
return ans
```

The invariant is that before each step `cur` equals the frequency score of the current window, reduced modulo. Each delta is exact because only the outgoing and incoming values change frequency, all other terms are untouched, and the two formulas are just the difference of consecutive powers. After both deltas and the count updates, the invariant holds for the shifted window. Maximizing `ans` over all windows therefore returns the maximum score - the comparison happens on reduced values, which is what "maximize the value under the modulo" requires.

## Complexity

- **Time:** $O(n \log k)$ - each slide does two modular exponentiations, each $O(\log k)$.
- **Space:** $O(k)$ for the window counter.

## Edge cases

- `k = n`: only one window, the loop never runs.
- `k = 1`: every window has score equal to its element - powers of exponent 1.
- Repeated values across the boundary (`a == b`): the window multiset is identical and the score is skipped.
- A value leaving the window entirely: the count-1 branch subtracts $a$, not $(a-1)a^0 = a-1$.
- Modular wraparound: a window can have a smaller reduced score than its true value, and the maximum is taken over the reduced scores by the problem's own definition.
