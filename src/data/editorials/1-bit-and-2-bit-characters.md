A binary array that ends in `0` is encoded with two kinds of characters: `0` is a one-bit character, while `10` and `11` are two-bit characters. We must decide whether the final character is necessarily the one-bit `0`. The naive traps are checking only the last bit - it is always `0`, so that decides nothing - and parsing from the right, which is ambiguous because `10` read backwards could be `0` plus a stray `1`. Parsing from the left is the reliable direction.

## The key observation

A left-to-right parse is forced. A `1` cannot start a one-bit character, so it must begin a two-bit code and consumes the next bit as well. A `0` is already a complete one-bit code. There is exactly one way to decode the array from the left, and it can be produced greedily.

## Approach

Start at index `0` and jump through the array: at index `i`, advance by `bits[i] + 1` - two positions after a `1`, one position after a `0` - while `i < n - 1`. The loop deliberately stops before the last index so the final bit is never consumed as the start of a character. At the end, compare `i` with `n - 1`:

- `i == n - 1`: the scan landed exactly on the last bit, which is the lone `0` of a one-bit character.
- `i == n`: the previous jump was a two-bit character ending at the last bit, so the final `0` was its second bit and is not a one-bit character.

```text
i = 0
n = len(bits)
while i < n - 1:
    i += bits[i] + 1
return i == n - 1
```

Invariant: at the top of each iteration, `i` is a character boundary and `bits[0..i)` has been parsed into complete characters. If `bits[i] == 1`, the only possible character there is two bits long, so the jump of 2 is forced; if `bits[i] == 0`, it is a complete one-bit character, so the jump of 1 is forced. Hence the parse is unique and the scan follows it exactly. Because the loop only runs while `i < n - 1` and each jump is 1 or 2, it exits with `i` equal to `n - 1` or `n`. In the first case the remaining bit is the final `0` standing alone; in the second, the last character started at `n - 2` and was two bits, so the final `0` was not its own character.

## Complexity

- **Time:** `O(n)` - each iteration advances `i` by at least one.
- **Space:** `O(1)` - a single index.

## Edge cases

- `[0]`: the loop is skipped, `i = 0 = n - 1`, answer `true`.
- `[1, 0]`: one two-bit `10`, `i = 2 = n`, answer `false`.
- `[0, 0]`: two one-bit characters, answer `true`.
- `[1, 1, 0]`: `11` then `0`, answer `true`.
- `[1, 1, 1, 0]`: `11` then `10`, answer `false`.
- A long run of ones before the final zero: the parity of the run decides, which the jumps handle automatically.
- The problem guarantees the array ends in `0`; if it did not, `n - 1` would not be a valid landing target for a one-bit character.
