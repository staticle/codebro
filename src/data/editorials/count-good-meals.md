A good meal is an unordered pair of distinct indices whose deliciousness values add up to a power of two, and the answer is the number of such pairs modulo $10^9 + 7$. With up to $10^5$ items, enumerating every pair costs about $5 \cdot 10^9$ checks - the naive trap. The constraint that saves us is the value bound: each value is at most $2^{20}$, so every sum is at most $2^{21}$ and only 22 powers of two can ever be a target.

## The key observation

For a fixed item of value `d`, a partner must have value `s - d` for one of those 22 powers `s`. If we sweep left to right and keep a frequency map of the values already seen, each pair is counted exactly once - at the moment its right-hand element is processed.

## Approach

- Compute `mx = 2 * max(deliciousness)`: no sum can exceed it.
- Keep `cnt`, a hash map from value to how many earlier items had that value.
- For each `d`, loop over the powers `s = 1, 2, 4, ...` up to `mx` and add `cnt[s - d]` to the answer.
- Only after trying every power, insert `d` into `cnt`.

```text
cnt = {}
mx = 2 * max(deliciousness)
ans = 0
for d in deliciousness:
    for s = 1; s <= mx; s *= 2:
        ans = (ans + cnt[s - d]) % MOD
    cnt[d] += 1
return ans
```

Before iteration `j`, `cnt[v]` equals the number of indices `i < j` with `deliciousness[i] = v`. During iteration `j`, for a power `s`, the lookup `cnt[s - d_j]` therefore counts exactly the earlier items `i` with `d_i + d_j = s`. A pair `(i, j)` with `i < j` is counted in one inner iteration only, at `s = d_i + d_j`, which is a power of two and at most `mx` precisely when the pair is good. Because the map only contains earlier items, no pair is counted twice and no pair is missed; summing over all `j` covers every unordered pair exactly once. Modular addition is associative and the answer is only needed modulo $10^9 + 7$, so reducing after each addition preserves the result.

## Complexity

- **Time:** $O(n \log M)$ where $M \le 2^{20}$ is the largest value - at most 22 hash lookups per item.
- **Space:** $O(n)$ worst case for the frequency map, which has at most one entry per distinct value.

## Edge cases

- A single element: no pair exists, answer 0.
- All zeros: `0 + 0 = 0` is not a power of two, answer 0.
- `[1, 1, 1]`: every pair sums to 2, answer 3.
- Values equal to $2^{20}$: the sum $2^{21}$ is covered because `mx` is doubled.
- A partner value `s - d` may be negative or absent; the map lookup simply yields 0.
- Many equal values (e.g. $10^5$ ones): the raw count exceeds 32 bits, so the modulo must be applied while accumulating.
