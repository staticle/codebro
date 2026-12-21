A string of `'*'` plates and `'|'` candles is up to `10^5` long, and each of up to `10^5` queries asks for the number of plates that have a candle on both sides inside the queried substring. Scanning each substring is `O(n * q)` and far too slow. Counting every plate in the range is the other trap: a plate at the edge with no candle to its left or right must not count, so the range's own candles decide what is valid.

## The key observation

Inside a query `[l, r]`, only the first candle at or after `l` and the last candle at or before `r` matter. Every plate strictly between them has candles on both sides, and every plate outside them lacks one - a plate before the first candle has no candle to its left in the substring, and a plate after the last has none to its right. So each query reduces to: find those two candles, then count plates between them.

## Approach

- Build `pre`, a prefix count of plates: `pre[i+1] = pre[i] + (s[i] == '*')`.
- Build `left[i]` = index of the nearest candle at or before `i`, carrying `-1` when there is none.
- Build `right[i]` = index of the nearest candle at or after `i`, carrying `-1`.
- For each query `[l, r]`, take `i = right[l]` and `j = left[r]`.
- If both exist and `i < j`, answer `pre[j] - pre[i+1]` (plates strictly between the candles); otherwise answer 0.

```text
pre = plate prefix sums
left[i] = last candle index <= i
right[i] = first candle index >= i
for [l, r] in queries:
    i = right[l], j = left[r]
    ans.push(i >= 0 and j >= 0 and i < j ? pre[j] - pre[i+1] : 0)
```

`right[l]` is the first candle inside the substring and `left[r]` is the last, because any candle in `[l, r]` is at least `l` and at most `r`. A plate at position `p` in the substring is between candles exactly when `i < p < j`: if `i < p < j` both candles surround it, and if `p <= i` or `p >= j` it is outside the outermost candles and misses one side. The prefix difference `pre[j] - pre[i+1]` counts precisely the plates in `(i, j)`, so each answer is exact. When there are fewer than two candles, `i` and `j` are `-1` or equal and the answer is 0.

## Complexity

- **Time:** `O(n + q)` - both directional arrays and the prefix sums take one pass each, one query each constant time.
- **Space:** `O(n)` for the three arrays plus the output.

## Edge cases

- No candles in a query: `right[l]` or `left[r]` is `-1`, answer 0.
- One candle: `i == j`, answer 0.
- Query endpoints on plates: `right[l]` and `left[r]` reach past them to the real candles.
- A candle exactly at `l` or `r` is included.
- Adjacent candles: no plates between them, difference 0.
- All plates: no candles at all, every answer 0.
