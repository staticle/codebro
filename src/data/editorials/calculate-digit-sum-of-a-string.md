You are given a string `s` of digits and an integer `k`. A round is allowed while `s` is longer than `k`: split `s` into consecutive blocks of `k` characters (the last block may be shorter), replace every block by the decimal digit sum of its characters, and concatenate. Repeat until the length is at most `k` and return the result. With `s.length <= 100` this is pure simulation, but two details trip people up: the loop condition is `len > k`, not `len >= k`, and a block sum can have several digits (`"346"` becomes `"13"`), so it must be appended as a decimal number, never as one character. Leading zeros are ordinary digits and must survive - `"00000000"` with `k = 3` returns `"000"`.

## Approach

Simulate one round at a time, rebuilding the string until it is short enough.

1. While `len(s) > k`, walk `s` in strides of `k`.
2. For each block, add its digit values and append the decimal representation of the sum to a buffer.
3. Replace `s` by the buffer and repeat.

```text
while length(s) > k:
    t = ""
    for i = 0, k, 2k, ... while i < length(s):
        x = 0
        for j = i .. min(i + k, length(s)) - 1:
            x += digit(s[j])
        t += decimal(x)
    s = t
return s
```

Each iteration performs exactly the transformation the statement defines: the partition is greedy from the left, the last block is the remainder, and every block contributes its digit sum written in decimal. The loop exits precisely when no further round is possible.

Termination is worth a sentence. A block's digit sum never exceeds the block read as a number, and new blocks are never longer than old ones, so a round can only lower the numeric value of `s` (leading zeros only help). Equality would require every block to already be a single digit, which is impossible when the length exceeds `k >= 2`. A strictly decreasing non-negative integer cannot run forever, so the loop ends.

## Complexity

- **Time:** `O(n * r)` where `n = s.length` and `r` is the number of rounds; each round is `O(n)`, and `r` is `O(log n)` for `k >= 3` because a block of `k` digits becomes at most `1 + log10(9k)` digits, with at most a couple of extra rounds for `k = 2`.
- **Space:** `O(n)` for the rebuilt string.

## Edge cases

- `s.length <= k`: zero rounds, `s` is returned unchanged - the condition is strict.
- `k` larger than the whole string: same, since no round can start.
- All zeros: every block sums to 0 and contributes `"0"`, so the length becomes the number of blocks - `"00000000"` with `k = 3` gives `"000"`.
- Multi-digit sums: `"9942385173"` with `k = 3` collapses over several rounds to `"573"`.
- `k = 2`: the only case where a round can keep the length unchanged (every pair sums to at least 10), but the following rounds collapse it.
- Leading zeros are preserved as digits; the string is never parsed as an integer.
