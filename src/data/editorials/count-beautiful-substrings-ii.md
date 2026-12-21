This is the same problem as Count Beautiful Substrings I, but with `n` up to `5 * 10^4`: the `O(n^2)` scan is now 2.5 billion checks. We need a single pass. The key is to rewrite both conditions in terms of prefix data. Let the score of a prefix be `vowels - consonants`; a substring has equal counts exactly when its two endpoint prefixes have equal scores. If a substring has `v` vowels and `v` consonants, its length is `L = 2v`, and `v * v % k == 0` is equivalent to `L^2 % (4k) == 0`. Let `l` be the smallest integer with `l^2 % (4k) == 0`; then `L^2 % (4k) == 0` exactly when `l` divides `L`.

## Approach

- Compute `l = pSqrt(4k)`: factor `4k`, and for each prime with exponent `e`, include it with exponent `ceil(e/2)`.
- Walk the string keeping the index `i` and `total = n + score` (a vowel adds `+1`, a consonant `-1`; the offset only keeps keys non-negative).
- A substring ending at `i` is beautiful for every earlier prefix `j` with the same score and `j % l == i % l`. Count them in a hash map keyed by `(i % l, total)`, seeded with the empty prefix at index `-1` (whose residue is `l - 1`).
- Add the map's current count to the answer, then insert the current prefix.

```text
l = pSqrt(4 * k)          # smallest l with (4k) divides l*l
count = { (l - 1, n): 1 }  # empty prefix: index -1, total n
total = n
ans = 0
for i in 0..n-1:
    total += 1 if s[i] is a vowel else -1
    ans += count[(i mod l, total)]
    count[(i mod l, total)] += 1
return ans
```

Every beautiful substring `s[j..i-1]` corresponds to the pair of prefix indices `(j-1, i)` with equal score and congruent indices mod `l`; the map counts exactly such earlier prefixes, so each substring is counted once at its right end. Conversely, any counted pair has equal score, hence `v == c`, and a length divisible by `l`, hence `L^2 % (4k) == 0` and `v * v % k == 0` - so every counted pair is beautiful. The two directions give a bijection.

## Complexity

- **Time:** `O(n)` expected - one hash lookup per character, plus `O(sqrt(k))` to compute `l`.
- **Space:** `O(n)` - at most one map entry per prefix.

## Edge cases

- `k = 1`: `l = 2`, so only even-length substrings are considered.
- `n < l`: no substring is long enough, answer 0.
- `k` a perfect square: `l` is smaller than `2k`, so more pairs qualify.
- The key packing `((i mod l) << 17) | total` is safe because `i mod l < 2000` and `total` stays below `2n <= 10^5 < 2^17`.
