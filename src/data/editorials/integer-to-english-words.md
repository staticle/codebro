Convert a non-negative integer up to `2^31 - 1` into its English words representation, such as `"One Hundred Twenty Three"` or `"Twelve Thousand Three Hundred Forty Five"`. The structure that matters is the grouping of decimal digits in threes: every group is read as a number below one thousand and followed by a scale word - Billion, Million, Thousand, or nothing. The naive trap is translating digit by digit. English is irregular below twenty and again for the tens inside each hundred, and a zero group in the middle must disappear entirely rather than produce `"One Million Zero Thousand"`. Zero itself is also special, because the empty string is the natural result of every helper.

## Approach

Precompute three tables: `lt20` for 0 through 19, `tens` for the multiples of ten, and `thousands = ['Billion', 'Million', 'Thousand', '']`. A helper `transfer(x)` converts any `x` in `0..999`:

- If `x == 0`, return the empty string.
- If `x < 20`, return `lt20[x]` plus a trailing space.
- If `x < 100`, return `tens[x // 10]`, a space, and `transfer(x % 10)`.
- Otherwise return `lt20[x // 100]`, `" Hundred "`, and `transfer(x % 100)`.

The main loop walks four chunk positions with `i = 10^9` and index `j` into `thousands`. While `i > 0`, if `num // i` is nonzero, append its words, the scale word, and a space, then reduce `num %= i`. Advance `j` and divide `i` by 1000 each round. Join and strip the pieces; return `"Zero"` early when `num` starts as 0.

```text
if num == 0: return "Zero"
res = []
i, j = 1_000_000_000, 0
while i > 0:
    if num // i != 0:
        res.append(transfer(num // i))
        res.append(thousands[j])
        res.append(" ")
        num %= i
    j += 1
    i //= 1000
return join(res).strip()
```

`transfer` is correct by the disjoint cases: below twenty the word is a table lookup, below one hundred the tens digit and the remainder are independent, and below one thousand the hundreds digit and the remainder are independent. The loop reads the number as up to four base-1000 chunks, most significant first; `thousands[j]` names chunk `j`, and skipping zero chunks removes exactly the groups that should not be spoken. Because each nonzero chunk is fully spoken before the scale word, concatenation yields the conventional reading, and `strip` removes the trailing space left by the last chunk.

## Complexity

- **Time:** `O(1)` - at most four chunks are processed and each chunk touches at most three digits, since `num < 2^31`.
- **Space:** `O(1)` - the tables are fixed size; only the output string grows, with at most a handful of words.

## Edge cases

- `num = 0`: returns `"Zero"`, the one case the loop would produce an empty string for.
- `num = 100`: the zero remainder is dropped, giving `"One Hundred"`.
- `num = 1000`: `"One Thousand"`, not `"One Thousand Zero"`.
- `num = 1_000_001`: `"One Million One"` - the empty middle groups vanish.
- `num = 20`: `"Twenty"`; the trailing space from `transfer` is stripped.
- `num = 1_000_000_000`: `"One Billion"`, the first scale word.
- `num = 2_147_483_647`: all four groups are spoken, ending in `"Six Hundred Forty Seven"`.
