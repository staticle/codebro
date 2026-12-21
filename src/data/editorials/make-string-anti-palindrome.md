An anti-palindrome of even length `n` has `s[i] != s[n-1-i]` for every `i`. We may swap characters freely; return the lexicographically smallest reachable anti-palindrome, or `"-1"` if none exists. Searching over arrangements explodes, but the reference sorts and repairs only the middle.

## The key observation

Feasibility depends only on frequencies: an anti-palindrome exists iff no character occurs more than `n/2` times. There are `n/2` mirrored pairs, and a character with more than `n/2` copies would have to put two copies in one pair. Conversely, if every frequency is at most `n/2`, the copies can always be split across pairs.

The sorted string is the smallest arrangement overall, so start there. After sorting, `cs[i] <= cs[n-1-i]` for `i < n/2`, so a pair is bad only when the two are equal - and if they are equal, everything between them is the same character. All the trouble lives in the middle block.

## Approach

Sort. With `m = n/2`, all pairs are fine when `cs[m-1] != cs[m]`: for `i < m`, `cs[i] <= cs[m-1] < cs[m] <= cs[n-1-i]`. Otherwise the middle block is one repeated character:

- find `i`, the first index at or after `m` whose character differs from the block;
- walk `j` from `m` while the mirrored pair `(j, n-1-j)` is equal, swapping `cs[i]` with `cs[j]` and advancing both;
- if `i` runs off the end first, return `"-1"`.

```text
sort cs
m = n / 2
if cs[m-1] == cs[m]:
    i = m
    while i < n and cs[i] == cs[i-1]: i += 1
    j = m
    while j < n and cs[j] == cs[n-1-j]:
        if i >= n: return "-1"
        swap(cs[i], cs[j])
        i += 1
        j += 1
return join(cs)
```

Why correct: each swap puts a strictly larger character at the earliest still-bad position `j`, fixing that pair, and later swaps touch only higher indices, so fixed pairs stay fixed. Consuming larger characters in increasing order - the first index past the block, then onward - puts the smallest available character at each repaired position, the lexicographically smallest repair. If the supply runs out, the middle character fills more than `n/2` positions and no arrangement exists.

## Complexity

- **Time:** `O(n log n)` - the sort dominates; the repair is linear.
- **Space:** `O(n)` for the character array.

## Edge cases

- `"abba"`: sorted `"aabb"`, middle pair differs, return `"aabb"`.
- `"abca"`: sorted `"aabc"`, already anti-palindromic.
- `"cccd"`: no larger character available, `"-1"`.
- `"aaaa"`: `-1` - one character fills everything.
- All distinct letters: the sorted order is already valid.
