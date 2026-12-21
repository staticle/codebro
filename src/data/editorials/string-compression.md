We must compress runs of equal characters in place inside the `chars` array: a run of length one stays a single character, a longer run becomes the character followed by the decimal digits of its length (so twelve `b`s become `b`, `1`, `2`). The function returns the new length; contents past that length are ignored. The constraint that matters is constant extra space - building a result string or a second array is the naive trap - and the subtle trap is multi-digit counts: writing only `run % 10` loses digits and misreports lengths of 10 or more. There is also an in-place hazard: writing digits must never overwrite characters that have not been read yet.

## Approach

Two pointers, both moving left to right:

- `i` is the start of the group being read.
- `k` is the next write position.

For each group, advance `j` from `i + 1` while `j < n` and `chars[j] == chars[i]`, so the run is `chars[i .. j-1]` with length `j - i`. Write `chars[i]` at `k` and advance `k`. If the run length exceeds one, convert it to its decimal string and write each digit at `k`, advancing `k` per digit. Then set `i = j` and process the next group.

Writes are always safe: for a run of length `L`, the compressed form uses `1` character when `L = 1` and `1 + digits(L) <= L` characters otherwise, so `k` never passes `j`. Unread input therefore always lies at or beyond `j`, while writes happen at or before `k < j`.

```text
i = 0
k = 0
n = length(chars)
while i < n:
    j = i + 1
    while j < n and chars[j] == chars[i]:
        j += 1
    chars[k] = chars[i]
    k += 1
    if j - i > 1:
        for c in decimal_digits(j - i):
            chars[k] = c
            k += 1
    i = j
return k
```

Why it is correct: the runs partition the array, and each iteration handles exactly one run, emitting precisely the specified encoding - the character once, plus the full length only when it is greater than one. The write pointer only moves forward, so encodings of consecutive runs are written back to back with no gaps, and after the last run `k` equals the total compressed length. Everything after `k` is stale data that the contract says to ignore. Multi-digit lengths are correct because every decimal digit of `j - i` is written in order.

## Complexity

- **Time:** `O(n)` - `i` and `j` scan each character once; digit writes total `O(n)`.
- **Space:** `O(1)` - only pointers and the digit buffer of the count.

## Edge cases

- One-character array `["a"]`: writes `a`, returns `1`.
- No adjacent repeats (`["a","b","c"]`): returns `3` unchanged.
- All identical (`["a"] * 12`): writes `a`, `1`, `2`, returns `3`.
- Counts crossing 10 and 100: digits are written individually, so `12` becomes `1`,`2`.
- The input may itself contain digits: they are only ever read at `j` or beyond, never confused with digits we write behind `j`.
- Longest input (2000 equal characters): count `2000` is four digits, still fits behind the read pointer.
