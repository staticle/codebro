Count the length-3 substrings of a string that contain three distinct characters, counting every occurrence even when the same triple of characters repeats. With $n \le 100$ a triple check per position is already fast, but the reference uses a sliding window with a bitmask, which works for any length and counts each good substring exactly once - at its right endpoint. The naive trap is testing each triple independently and re-reading characters; the window maintains the distinctness property incrementally.

## The key observation

Exactly one length-3 substring ends at each position $r$: `s[r-2..r]`. It is good iff those three characters are distinct, which is equivalent to the longest all-distinct window ending at $r$ having length at least 3 - because that window contains exactly the characters that can appear in a distinct suffix ending at $r$.

## Approach

Keep a window `[l, r]` with all distinct characters, represented by a 26-bit mask. For each `r`, while the mask already contains `s[r]`, remove `s[l]` from the mask and increment `l`; then add `s[r]`. If the window length `r - l + 1` is at least 3, increment the answer.

```text
ans = 0
mask = 0
l = 0
for r in 0..n-1:
    x = s[r] - 'a'
    while mask has bit x:
        mask ^= bit(s[l] - 'a')
        l += 1
    mask |= bit(x)
    if r - l + 1 >= 3:
        ans += 1
return ans
```

The window invariant is that `[l, r]` is the longest suffix ending at `r` with all distinct characters: when `s[r]` duplicates an earlier character, every valid window must start after that earlier copy, and shrinking until it is removed restores distinctness while discarding as few characters as possible. Since the only candidate substring ending at `r` is `s[r-2..r]`, and it is good exactly when it lies inside this window (length at least 3), each good substring is counted once and no bad one is counted.

## Complexity

- **Time:** $O(n)$ - each index enters and leaves the window at most once.
- **Space:** $O(1)$ - a 26-bit mask and two pointers.

## Edge cases

- `n < 3`: the window never reaches length 3, answer `0`.
- All characters equal: the window stays at length 1, answer `0`.
- Repeats farther than two positions back, like `abca`: the window is `bca` at the end and counts `bca`.
- Repeated occurrences of the same good triple, like `abc` twice: both are counted at their own right endpoints.
- Uppercase or other characters are not part of the stated input; the mask assumes lowercase letters.
