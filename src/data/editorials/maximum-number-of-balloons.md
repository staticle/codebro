Count how many complete copies of the word `balloon` can be spelled from `text`, using each character at most once. `text` is lowercase and at most `10^4` characters. The naive trap is repeated search-and-remove: find the letters of one copy, delete them, repeat - `O(n * answer)` of string churn - or taking the plain minimum letter frequency, which ignores that `l` and `o` are needed twice per copy.

## Approach

One pass builds a frequency table over the 26 letters. Then halve (integer division) the counts of `l` and `o`, since each copy consumes two of each, and take the minimum over the five required letters `b`, `a`, `l`, `o`, `n`. The reference does exactly this with a `Counter`: `cnt['o'] >>= 1`, `cnt['l'] >>= 1`, then `min(cnt[c] for c in 'balon')` - the string `balon` lists each distinct letter once, with the doubled ones already divided.

```text
cnt = array of 26 zeros
for c in text:
    cnt[c] += 1
cnt['l'] = cnt['l'] // 2
cnt['o'] = cnt['o'] // 2
return min(cnt[c] for c in "balon")
```

One copy consumes one `b`, one `a`, two `l`, two `o` and one `n`, and no character can serve two copies. So for any number of copies `t` we need `t <= b`, `t <= a`, `2t <= l`, `2t <= o`, `t <= n`, which gives `t <= min(b, a, floor(l/2), floor(o/2), n)`. Conversely, taking `t` equal to that minimum never exceeds any supply: `b`, `a`, `n` need one each and `l`, `o` need twice `t`, which the halved counts cover. Extra letters are irrelevant. The upper bound is therefore achievable, so it is exact.

## Complexity

- **Time:** `O(n)` - one pass over the text plus a constant-size minimum.
- **Space:** `O(1)` - 26 counters.

## Edge cases

- `"leetcode"`: no `b`, `a` or `n`, so 0.
- Text shorter than 7 characters: 0.
- `"balloon"`: exactly one copy.
- `"balloonballoon"`: 2, consuming `l = 4` and `o = 4`.
- Leftover single `l` or `o` after halving does not contribute.
- Only lowercase letters occur, so a fixed 26-slot table is safe.
