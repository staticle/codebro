Given `cards`, find the length of the shortest contiguous run that contains two equal values, or `-1` if none exists. With up to 10^5 cards, checking every window, or every pair of equal cards, is `O(n^2)` and is the naive trap. The saving observation is that only neighboring occurrences of a value ever matter.

## The key observation

For one value, suppose its occurrences are at positions `p1 < p2 < ...`. Any window containing two occurrences of it contains some consecutive pair `(pj, pj+1)`, and the window between them has length `pj+1 - pj + 1`, no longer than the original window. So the optimum is always achieved by two consecutive occurrences of some value, and it is enough to remember, for each value, the position where it was last seen.

## Approach

Walk the array once with a hash map `last` from value to its most recent index:

- At index `i` with value `x`, if `x` is already in `last` at index `j`, the run `cards[j..i]` is a valid pick of length `i - j + 1`; update the answer.
- Then set `last[x] = i`, so the next occurrence pairs with this one.
- At the end return `-1` if no pair was found.

```text
last = {}
ans = infinity
for i, x in enumerate(cards):
    if x in last:
        ans = min(ans, i - last[x] + 1)
    last[x] = i
return -1 if ans == infinity else ans
```

Every candidate considered is a genuine window with a matching pair, so `ans` is never smaller than the true optimum. Conversely, take an optimal window `[l, r]` and a value repeated inside it at positions `a < b`. When the scan reaches `b`, `last[x]` is the previous occurrence of `x`, which is at least `a`, so the candidate `b - last[x] + 1` is at most `b - a + 1`, which is at most the window length. Hence the scan finds a candidate no worse than any window, and the two bounds meet: `ans` is exactly the minimum.

## Complexity

- **Time:** `O(n)` - one pass with constant work per card.
- **Space:** `O(n)` for the map, at most one entry per distinct value.

## Edge cases

- No repeated value: the answer stays infinite and `-1` is returned.
- Two equal cards adjacent: length `2`, the smallest possible.
- A single card: no pair, `-1`.
- Many copies of one value: only consecutive occurrences are compared, which is enough.
- Values up to `10^6`: a hash map works directly, and a fixed array of size `10^6 + 1` would too.
- Equal values far apart while a closer pair exists: for `[1, 2, 1, 2, 2]` the answer is `2` from the adjacent `2`s, not `3` from the `1`s.
