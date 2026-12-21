Given `n` rectangles as `[width, height]` pairs, count the unordered pairs that share the same width-to-height ratio. With `n` up to `10^5` the naive double loop compares every pair - about `5 * 10^9` comparisons - and even a per-pair cross check like `w1 * h2 == w2 * h1` needs care because each product can reach `10^10` and overflow a 32-bit integer. Storing `w / h` as a floating-point key happens to agree for these bounds, but it invites arguments about rounding that an exact representation avoids entirely. The reference reduces every ratio to a canonical integer pair.

## The key observation

Two positive fractions are equal exactly when their reduced forms are equal. Dividing `w` and `h` by `g = gcd(w, h)` gives the unique pair `(w/g, h/g)` with no common factor, so `w/h == w'/h'` if and only if the reduced pairs are identical. That turns "same ratio" into "same tuple", which a hash map can count.

## Approach

1. Keep `ans = 0` and an empty map `cnt` from reduced ratio to how many rectangles have it.
2. For each rectangle `(w, h)`: reduce it by its gcd.
3. Add `cnt[key]` to `ans` - each earlier rectangle with the same ratio forms one new pair with this one.
4. Increment `cnt[key]`.

```text
ans = 0
cnt = {}
for (w, h) in rectangles:
    g = gcd(w, h)
    key = (w / g, h / g)
    ans += cnt.get(key, 0)
    cnt[key] = cnt.get(key, 0) + 1
return ans
```

After processing the first `t` rectangles, `cnt[key]` is the number of them with that reduced ratio and `ans` is the number of interchangeable pairs among them. Adding rectangle `t + 1` creates exactly `cnt[key]` new pairs - one with each earlier member of its class - and no pair is counted twice, because a pair is always charged to its later index. Reduction preserves the ratio and is injective on ratios, so no two different ratios collide in the map. The final `ans` therefore counts every interchangeable pair exactly once.

## Complexity

- **Time:** `O(n log V)` - a gcd per rectangle, `V = 10^5`; map operations are expected `O(1)`.
- **Space:** `O(n)` for the map, at most one entry per rectangle.

## Edge cases

- `n = 1`: no pairs, answer 0.
- All rectangles share a ratio: `n(n-1)/2` pairs, which for `n = 10^5` is 4,999,950,000 and does not fit a signed 32-bit integer - accumulate in 64-bit where the language distinguishes.
- `[4,5]` and `[7,8]`: different ratios, answer 0.
- Equal widths with different heights (or the reverse): different ratios unless the other coordinate also matches proportionally.
- Rectangles already in lowest terms: `g = 1`, the key is the pair itself.
- Same ratio written differently, such as `[4,8]` and `[15,30]`: both reduce to `(1, 2)` and pair.
