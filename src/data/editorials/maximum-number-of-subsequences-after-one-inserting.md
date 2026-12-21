Given a string `s` of uppercase letters (length up to `10^5`), insert at most one uppercase letter anywhere to maximize the number of `"LCT"` subsequences. Re-scanning the string for every candidate insertion — 26 letters times `n` positions times an `O(n)` count — is `O(26 n^2)`, far too slow, and even a single re-scan per position defeats the purpose. The reference instead accounts for each insertion analytically with two cheap sweeps.

## The key observation

Without any insertion, the number of `"LCT"` subsequences is `Σ` over each `'C'` of (L's before it) × (T's after it). An inserted letter only helps through the subsequence it completes: an `'L'` or `'C'` placed between the L-region and the T-region adds (L's to the left) × (T's to the right); an `'L'` at the very front adds one new subsequence per existing CT pair; a `'T'` at the very end adds one per existing LC pair. An interior `'T'` insertion only covers LC pairs entirely before it, a subset of the end insertion, so it is never strictly better.

## Approach

- Count `r`, the total number of `'T'`s, up front.
- Sweep left to right maintaining `l` (L's seen) and `r` (T's strictly ahead): at each `'C'` add `l * r` to the base answer; after updating, track `mx = max(l * r)` over every split point.
- `calc(t)` counts occurrences of the two-letter subsequence `t` in one pass.
- Return `ans + max(mx, calc("LC"), calc("CT"))`.

```text
r = count of 'T' in s
calc(t):
    a = 0, cnt = 0
    for c in s:
        if c == t[1]: cnt += a
        if c == t[0]: a += 1
    return cnt

ans = 0, l = 0, mx = 0
for c in s:
    if c == 'T': r -= 1
    if c == 'C': ans += l * r
    if c == 'L': l += 1
    mx = max(mx, l * r)
return ans + max(mx, calc("LC"), calc("CT"))
```

The sweep's ordering makes every split point appear exactly once: `'T'` decrements before the max so splits just before a T are covered, and `'L'` increments before the max so splits just after an L are covered. At a split, `l * r` is the gain of inserting `'L'` there (the new L joins the left side) and also of inserting `'C'` there (it completes each left-L with each right-T) — one value serves both letters. `calc("CT")` is the front-`'L'` gain and `calc("LC")` the end-`'T'` gain, matching the key observation. Since at most one insertion is allowed, the answer adds the single best gain to the base count; gains are never combined. Magnitudes: the base count peaks near `(n/3)^3 ≈ 3.7·10^13` and gains near `(n/2)^2 ≈ 2.5·10^9`, both within 64-bit and double-exact integer range.

## Complexity

- **Time:** `O(n)` — three linear passes (count T's, main sweep, two `calc` scans).
- **Space:** `O(1)`.

## Edge cases

- A string missing any of L, C, or T: base and every gain are `0`.
- Single-character strings: answer `0`.
- Front and end insertions are legal and are exactly what the `calc("CT")` and `calc("LC")` terms capture.
- A string already containing `"LCT"`: the base counts it, and an insertion can still add more.
- Letters other than L, C, T are ignored by every counter and can sit anywhere without effect.