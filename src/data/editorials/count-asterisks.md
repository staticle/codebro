Count the `*` characters of `s` that lie outside paired vertical bars. Every `|` belongs to exactly one pair - the 1st with the 2nd, the 3rd with the 4th, and so on - so the excluded regions are precisely the gaps between bars 1-2, 3-4, .... A tempting shortcut is to split on `|` and sum the lengths of every other segment; that works, but it allocates an array of pieces for a problem that only needs a flag. The string is short enough that either passes, yet a single pass is simpler and constant-space.

## Approach

- Keep a flag `ok` initialized to `1` (true), meaning the current position is outside an excluded region.
- Scan the characters: on `*`, add `ok` to the answer; on `|`, flip `ok` with `ok ^= 1`.
- Because bars arrive in pairs, the flag alternates counted/excluded exactly at pair boundaries: the first bar opens an excluded region, the second closes it.

```text
ans = 0
ok = 1
for c in s:
    if c == '*': ans += ok
    else if c == '|': ok ^= 1
return ans
```

The invariant is that before each character, `ok` is 1 exactly when an even number of bars has been seen. Since the bars pair consecutively, that is exactly "not between an open bar and its partner". A star is counted if and only if it lies outside every excluded region, which is the definition of the answer. The problem guarantees an even number of bars, so the flag ends in the counted state, though the result does not depend on that.

## Complexity

- **Time:** `O(n)` for string length `n`.
- **Space:** `O(1)` - one counter and one flag.

## Edge cases

- No bars: every star counts.
- No stars: the answer is `0`.
- An empty excluded region (`||`): the flag toggles twice and nothing inside is lost.
- A star immediately before or after a bar is classified by the flag in effect at its own position.
- A trailing bar closes the last pair, so stars after it are counted; the even-bar guarantee makes this consistent.
- The whole string excluded (starts and ends with bars, no other bars): the answer is `0`.
