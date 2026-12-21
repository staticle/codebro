Fill a `rows x cols` screen with copies of `sentence`, keeping word order, separating words by exactly one space, and never splitting a word. Return how many complete copies fit. `rows` and `cols` can be 20,000 each, so simulating word by word per row is at best `O(rows * words-per-row)` - and a single word can span most of a row, making the bookkeeping fiddly. The naive traps are mishandling the space between the end of one sentence and the start of the next, and looping forever when a word is wider than the screen.

## Approach

Glue the sentence into one string with single spaces and a trailing space: `s = " ".join(sentence) + " "`. Laying out copies of the sentence is exactly walking the infinite repetition of `s`, so track `cur`, the index in that infinite string where the next row starts (never reduced modulo `m` until it is read).

For each row, `cur += cols` tentatively fills the row. Then:

- If `s[cur % m]` is a space, the row ends exactly at a word boundary; consume the space with `cur += 1` so the next row starts at a word.
- Otherwise the row would cut a word; back up until the previous character is a space, i.e. to the start of that word.

```text
s = join(sentence, " ") + " "
m = len(s); cur = 0
for each row:
    cur += cols
    if s[cur % m] == " ":
        cur += 1
    while cur > 0 and s[(cur - 1) % m] != " ":
        cur -= 1
return cur // m
```

Each copy of the sentence occupies exactly `m` characters of the infinite string (including its trailing space), so `cur // m` is the number of complete copies consumed.

Greedy packing is optimal: a row's words are forced to be the next words in order, and consuming the longest prefix that fits never leaves fewer words for later rows than stopping earlier would. The backup loop removes at most one word's length, and when a word is longer than `cols` the index backs up to the same word start every row, so `cur` stops growing and the answer is `0` rather than an infinite loop.

## Complexity

- **Time:** `O(|s| + rows * L)` where `L` is the longest word - `O(rows)` in practice since `L <= 10`.
- **Space:** `O(|s|)` for the joined string.

## Edge cases

- A word longer than `cols`: returns `0`, the screen cannot hold it.
- One word, `rows = 2, cols = 8`, `sentence = ["hello"]`: two copies fit.
- A row ending exactly on a space: the space is consumed, not counted twice.
- `cols` exactly equal to a word's length: the following space is consumed and the next row starts cleanly.
- `rows = 1`: returns the number of copies fitting in a single row.
