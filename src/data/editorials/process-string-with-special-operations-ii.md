You are given the same operation string `s` over lowercase letters with `*`, `#`, and `%` as its easier sibling - letters append, `*` pops, `#` doubles, `%` reverses - plus an index `k`, and must return the `k`-th character of the final result or `'.'` if `k` is out of bounds. Now `s.length` reaches `10^5` and the result can reach `10^15` characters, so the naive trap is fatal: building the string explicitly is impossible. Only the length and the index matter, and both can be tracked as numbers.

## The key observation

Never construct the result. A forward pass computes only its final length `m` (each `*` decrements but never below zero, each `#` doubles, each letter increments, `%` leaves it unchanged). Then walk `s` backwards, undoing each operation on the pair `(m, k)`: the length before a character is derivable, and the index `k` either survives unchanged, shifts by half after a doubling, mirrors after a reversal, or pins down a letter directly.

## Approach

- Forward pass with length `m = 0`: `*` does `m = max(0, m - 1)`, `#` does `m <<= 1`, a letter does `m += 1`, `%` does nothing. If `k >= m`, return `'.'`.
- Backward pass over `s` in reverse, where `m` is the length just after the current character was applied:
  - `*`: the pop removed one character, so undo with `m += 1`.
  - `#`: the previous length was `m // 2`; if `k >= m // 2`, the index sits in the appended copy, so `k -= m // 2`.
  - `%`: reversal maps index `j` to `m - 1 - j`, so set `k = m - 1 - k`.
  - Letter: the previous length was `m - 1` and the letter occupied index `m - 1`; after `m -= 1`, if `k == m`, return this character.

```text
m = 0
for c in s:                      # forward: final length
    if c == "*": m = max(0, m - 1)
    elif c == "#": m <<= 1
    elif c != "%": m += 1
if k >= m: return "."
for c in reversed(s):            # backward: undo operations
    if c == "*":
        m += 1
    elif c == "#":
        m //= 2
        if k >= m: k -= m
    elif c == "%":
        k = m - 1 - k
    else:
        m -= 1
        if k == m: return c
```

The invariant is that during the backward walk, `m` is the length of the state just after the current character's operation, and `k` is an index into the state before that operation (or already resolved). Each undo branch restores the pre-operation length and maps the index through the inverse operation, so at a letter, `k == m` exactly identifies the character appended at the shorter state's last position. Every index is valid because the forward pass guaranteed `k < m`.

## Complexity

- **Time:** `O(|s|)` - two linear passes with constant-size arithmetic on values up to `10^15`.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `k >= m` after the forward pass, including an empty final result (as in `"z*#"`): return `'.'`.
- Excess `*` on an empty state: the `max(0, ...)` clamp keeps the length at zero.
- `k` landing in the second half after `#`: handled by the `k -= m // 2` shift.
- `%` before a letter: the mirror step must run before the letter check, matching the forward order of operations.
- `k = 0` with a non-empty result: returns the first character.