The input is an array of bytes and the task is to decide whether it is a well-formed UTF-8 sequence. A character is 1 to 4 bytes: a single byte starts with `0`; a multi-byte character starts with `n` one-bits followed by a zero, and is followed by `n - 1` continuation bytes of the form `10xxxxxx`. The constraint that matters is that validity is global: a byte can only be judged in the context of the character it belongs to, and the sequence must end exactly at a character boundary. The naive traps are checking each byte in isolation, treating `10xxxxxx` as a legal leader, accepting `11111xxx` (a 5-byte prefix, not allowed), and forgetting to reject a sequence that is cut off at the end.

## Approach

Keep a counter `cnt` of continuation bytes still owed by the current character:

- If `cnt > 0`, this byte must be a continuation: require `v >> 6 == 0b10`, then decrement `cnt`.
- Otherwise classify the byte as a leader by masking:
  - `v >> 7 == 0`: 1-byte character, nothing more is owed.
  - `v >> 5 == 0b110`: 2-byte character, `cnt = 1`.
  - `v >> 4 == 0b1110`: 3-byte character, `cnt = 2`.
  - `v >> 3 == 0b11110`: 4-byte character, `cnt = 3`.
  - Anything else is invalid: a bare continuation byte or a 5+ byte prefix.
- At the end, require `cnt == 0`.

```text
cnt = 0
for v in data:
    if cnt > 0:
        if v >> 6 != 0b10: return false
        cnt -= 1
    elif v >> 7 == 0:      cnt = 0
    elif v >> 5 == 0b110:  cnt = 1
    elif v >> 4 == 0b1110: cnt = 2
    elif v >> 3 == 0b11110: cnt = 3
    else: return false
return cnt == 0
```

The counter is exactly the number of bytes the current character still needs: it is set from the leader's length and consumed by each continuation. The mask tests are mutually exclusive and cover every byte value: `0xxxxxxx`, `110xxxxx`, `1110xxxx`, `11110xxx`, and the invalid remainder `10xxxxxx`/`11111xxx`. Continuations are only accepted while a character is open, so a stray `10xxxxxx` leader is rejected. The final check catches truncation - if the input ends mid-character, `cnt` is positive.

## Complexity

- **Time:** $O(n)$ - one pass, constant work per byte.
- **Space:** $O(1)$ - a single counter.

## Edge cases

- `[197, 130, 1]`: true - a 2-byte character then ASCII.
- `[235, 140, 4]`: false - the second continuation is missing.
- `[128]`: false - a continuation byte with no leader.
- `[235, 140]`: false - truncated 3-byte character, caught by the final check.
- `[240, 144, 128, 128]`: true - a 4-byte character.
- `[248, 130, 130, 130]`: false - `11111000` is a 5-byte prefix.
- `[255]`: false.
