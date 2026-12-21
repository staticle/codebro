Given a string `s` of lowercase English letters, return the index of the first character that occurs exactly once, or `-1` when every character repeats. The constraint that matters is order: a character can be unique but not the first unique one, so the answer is the earliest index with frequency one, not any unique character. The naive trap is scanning the rest of the string for each character, which is $O(n^2)$ at $n = 10^5$. A subtler trap is toggling characters in a set: a letter that appears three times is added, removed, and added again, so it ends up looking unique. Counting occurrences avoids both.

## Approach

Two passes over the string:

- First, count every letter. Since the alphabet is fixed at 26 lowercase letters, an array of 26 counters (or a hash map) is enough.
- Then walk the string left to right with its index and return the first index whose letter has count exactly one.
- If the walk finishes, every letter occurs at least twice, so return `-1`.

```text
cnt = array of 26 zeros
for c in s:
    cnt[c - 'a'] += 1
for i from 0 to len(s) - 1:
    if cnt[s[i] - 'a'] == 1:
        return i
return -1
```

The first pass makes `cnt[c]` the exact number of occurrences of `c`; nothing later changes those counts. The second pass visits indices in increasing order, so the first one it accepts is the smallest index among characters with frequency one - exactly the first non-repeating character. If no index is accepted, no character is unique. Returning early is safe because later positions are larger by construction.

## Complexity

- **Time:** $O(n)$ - two linear passes over `s`.
- **Space:** $O(1)$ - 26 counters, independent of the input size (a hash map is $O(\min(n, 26))$).

## Edge cases

- `"leetcode"`: returns `0`, the first `l`.
- `"loveleetcode"`: returns `2`, even though `t` at index 7 is also unique.
- `"aabb"`: returns `-1`, every letter repeats.
- `"aaa"`: returns `-1`; the set-toggle approach would wrongly call `a` unique.
- Single character: returns `0`.
- All distinct characters: returns `0` immediately.
