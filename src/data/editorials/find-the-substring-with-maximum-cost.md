Given a string `s` of up to `10^5` lowercase letters, a string `chars` of distinct letters, and values `vals`, return the maximum cost of any substring. A character in `chars` is worth its `vals` entry; every other character is worth its 1-indexed alphabet position. Values may be negative, and the empty substring costs `0`, so the answer is never negative. Enumerating all substrings is `O(n^2)` and too slow; a plain Kadane loop that resets to zero is close, but the cleanest reference formulation is prefix sums with a running minimum.

## The key observation

Let `pre[j]` be the total value of the first `j` characters. The cost of the substring `s[i..j)` is `pre[j] - pre[i]`. For a fixed end `j`, the best start is the one with the smallest `pre[i]` seen so far, so one pass that tracks the minimum prefix answers every end at once.

## Approach

- Build a lookup from each character of `chars` to its value; for other characters use `ord(c) - ord('a') + 1`.
- Keep `tot` (prefix sum so far), `mi` (minimum prefix seen, initialized to `0`), and `ans` (best cost, initialized to `0`).
- For each character: add its value to `tot`, update `ans = max(ans, tot - mi)`, then update `mi = min(mi, tot)`.
- Return `ans`.

```text
value = map chars[i] -> vals[i]
tot = 0, mi = 0, ans = 0
for c in s:
    tot += value.get(c, alphabet_position(c))
    ans = max(ans, tot - mi)
    mi = min(mi, tot)
return ans
```

After processing position `j`, `mi` is the minimum prefix over `pre[0..j]` and `ans` is the maximum of `pre[j'] - min(pre[0..j'])` over all processed ends `j'`. Each candidate equals the cost of the substring starting right after the minimizing prefix and ending at `j'`, so `ans` never exceeds a real substring cost; conversely every substring is considered when its end is processed. Initializing `mi = 0` includes the empty prefix, which is exactly what makes the empty substring available and keeps the result at least `0`.

## Complexity

- **Time:** `O(n)` - one pass over `s`, constant work per character.
- **Space:** `O(1)` - the lookup holds at most 26 entries.

## Edge cases

- All values negative: `ans` stays `0`, the empty substring.
- `vals` containing positive and negative entries: the minimum prefix can occur late, capturing a profitable middle segment.
- `chars` covers every letter: the alphabet fallback is never used.
- A character of `chars` with value equal to its alphabet position: both branches agree.
- Single character: the answer is `max(0, value)`.
- Mixed segments such as `"abca"` with a very negative `b`: dropping the bad prefix is handled automatically by `mi`.
