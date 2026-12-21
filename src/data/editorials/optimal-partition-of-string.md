Partition `s` into the fewest substrings such that no substring contains a repeated character. With `n` up to `10^5` and a 26-letter alphabet, a DP over cut positions would be `O(n^2)`; the greedy cut is provably optimal and runs in one pass.

## The key observation

Let `i` be the first position whose character already appeared earlier in the current segment, at position `j < i`. Any valid partition needs a boundary somewhere between `j` and `i`, so no valid first segment can reach past `i - 1`. Cutting exactly at `i - 1` is also safe: `[0, i-1]` is unique by definition of `i`, and taking the longest valid prefix only removes characters from the remaining segments, never invalidating them. Therefore the greedy "cut just before the first repeat" loses nothing.

## Approach

Track the set of letters in the current segment as a 26-bit mask. For each character:

- If its bit is already set, start a new segment: increment the answer and clear the mask.
- Set the bit.

The answer starts at 1 because a non-empty string always has at least one segment.

```text
ans = 1
mask = 0
for c in s:
    bit = 1 << (ord(c) - ord('a'))
    if mask & bit:
        ans += 1
        mask = 0
    mask |= bit
return ans
```

Each produced segment is valid by construction: a repeat triggers a cut before the repeated character is inserted, and the mask is cleared at that moment. Optimality follows from the exchange argument above: take any optimal partition and let `i` be the first repeat position within the greedy first segment's span. Its first cut `p <= i - 1`. Moving that cut to `i - 1` keeps the first segment unique and only shortens later segments, so the number of segments does not increase. Applying the argument inductively to the remainder shows the greedy count is minimal.

## Complexity

- **Time:** `O(n)` - one pass, constant work per character.
- **Space:** `O(1)` - a single 26-bit mask (an integer).

## Edge cases

- All characters distinct: one segment, answer 1.
- All characters equal: each occurrence starts a new segment, answer `n`.
- Immediate repeats like `"aa"`: the second `a` triggers a cut, answer 2.
- A repeat after a long gap, e.g. `"abca"`: cut before the second `a`, giving `("abc", "a")`.
- The alphabet bound is exactly 26, so a mask fits in a normal integer and a segment can never exceed 26 characters.
