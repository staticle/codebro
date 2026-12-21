We need the longest contiguous slice of `s` in which no character appears twice. Two facts drive everything:

1. Every substring of a valid window is valid, so if `s[left..right]` has no duplicate, shrinking it from either side keeps it valid.
2. When the window grows to include a repeated character `c`, the only way to repair it is to move `left` past the **previous** occurrence of `c`. Any smaller move leaves the duplicate inside.

That is the sliding-window invariant: `left` is the smallest index such that `s[left..right]` is duplicate-free. Because `left` never moves backwards, each character enters and leaves the window at most once.

## Approach

Keep `last`, a map from character to the most recent index where it was seen, and `left`, the start of the current window. For each `right`:

- If `last[s[right]]` exists and is at or after `left`, the character is inside the window already, so set `left = last[s[right]] + 1`.
- Record `last[s[right]] = right`.
- The current window is `right - left + 1` characters; keep the maximum.

The `>= left` check matters. With `s = "abba"`:

| right | char | last before | left | window |
| --- | --- | --- | --- | --- |
| 0 | a | - | 0 | `a` |
| 1 | b | - | 0 | `ab` |
| 2 | b | 1 | 2 | `b` |
| 3 | a | 0 | 2 | `ba` |

At `right = 3` the previous `a` is at index 0, which is *before* the window start, so it must be ignored. Using `left = max(left, last[ch] + 1)` makes that explicit and avoids the branch.

```text
last = empty map
left = 0
best = 0
for right from 0 to n - 1:
    ch = s[right]
    if ch in last:
        left = max(left, last[ch] + 1)
    last[ch] = right
    best = max(best, right - left + 1)
return best
```

Invariant at the end of each iteration: `s[left..right]` contains no duplicate, and `left` is as small as possible.

- *No duplicate:* if `ch` was new to the window, nothing changed. If it was a duplicate, `left` moved one past its previous index, and no other duplicate can exist inside because the window was valid before.
- *Minimality:* moving `left` any further left would re-include the previous occurrence of `ch`.
- *Maximality:* every valid window ends at some `right` and starts at or after the minimal `left`, so its length is at most `right - left + 1`, which is measured on every step.

## Complexity

- **Time:** `O(n)` - `right` visits each character once and `left` only advances.
- **Space:** `O(min(n, σ))` for the map, where `σ` is the alphabet size (at most 128 for ASCII input).

## Edge cases

- Empty string: the loop never runs and `best` stays `0`.
- All identical characters (`"bbbbb"`): `left` trails `right` by exactly one, answer `1`.
- A repeat that is already outside the window (`"abba"`): handled by the `max`, not by resetting `left` blindly.
- Spaces and digits are ordinary characters - the map is keyed by code point, not by letter class.
