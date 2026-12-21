A license key is a string of letters, digits and dashes that must be rewritten in blocks of exactly `k` characters, except the first block, which may be shorter but must contain at least one character. Every lowercase letter becomes uppercase, the original dashes disappear, and a single dash separates consecutive blocks. The string can be $10^5$ characters long and its dashes may be leading, trailing or consecutive, so the naive trap of splitting on `-` and rejoining produces empty groups, a first group of the wrong size, or a stray trailing dash.

## Approach

The reference solution needs the size of the first group before it can emit anything, so it derives that size from a count.

- Count the non-dash characters: `m = len(s) - s.count('-')`.
- The first group holds `m % k` characters, or `k` when the remainder is zero (there is at least one character to place).
- Scan left to right with a counter `cnt` initialized to that first-group size. Skip dashes; for every other character append its uppercase form and decrement `cnt`.
- When `cnt` hits zero, reset it to `k` and append a dash, unless the current index is the last character of `s`.
- Remove a trailing dash at the end, because the remaining characters of `s` may all be dashes.

The remainder is exactly the first group's size: the total is `first + k * (groups - 1)`, so `first = m % k`, and a zero remainder means every group, including the first, is full.

```text
m = len(s) - count('-', s)
cnt = m % k
if cnt == 0: cnt = k
out = []
for i, c in enumerate(s):
    if c == '-': continue
    out.append(upper(c))
    cnt -= 1
    if cnt == 0:
        cnt = k
        if i != len(s) - 1: out.append('-')
return join(out) with any trailing '-' removed
```

Every non-dash character is emitted exactly once and in its original order, only uppercased, so the key's content is preserved. Dashes are never copied from the input; new ones are inserted only after a completed group and only when more characters follow, and the final trim removes a dash left by trailing input dashes. The counter starts at the first group's required size and resets to `k`, so the first group is as long as the remainder dictates and every later group has exactly `k` characters. The result satisfies all three formatting rules, and grouping all characters with a longer first group would overflow `k` somewhere else.

## Complexity

- **Time:** `O(n)` - one pass over `s`, constant work per character.
- **Space:** `O(n)` - the output buffer, which is the answer itself.

## Edge cases

- `s` contains only dashes: `m = 0`, nothing is appended, and the answer is `""`.
- Leading or consecutive dashes are skipped, and the first real character still opens the first group.
- Trailing dashes leave a dangling dash that the final trim removes.
- `k` larger than `m`: one short first group and no dashes.
- `k = 1`: every character becomes its own group.
- `"2-5g-3-J"` with `k = 2` gives `"2-5G-3J"`.
