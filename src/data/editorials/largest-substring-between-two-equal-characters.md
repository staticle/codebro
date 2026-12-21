Given a string `s`, find the greatest number of characters strictly between two equal characters; if no character repeats, return `-1`. The naive approach compares every pair of positions, $O(n^2)$, and for $n \le 300$ it would technically pass - but the alphabet is only 26 lowercase letters, which makes a single pass enough. For a fixed right endpoint, the widest gap comes from the earliest occurrence of that character, so only the first occurrence of each letter needs to be remembered.

## Approach

- Keep `first[26]`, initialized to `-1` for every letter.
- Scan `s` left to right with index `i`.
- If `first[c] == -1`, this is the first sighting of `c`: record `i`.
- Otherwise `c` appeared earlier, and the substring between the two positions has length `i - first[c] - 1`; take the maximum with the answer so far.
- Return the answer, which stays `-1` if no letter ever repeated.

```text
first = [-1] * 26
ans = -1
for i, c in enumerate(s):
    j = c - 'a'
    if first[j] == -1:
        first[j] = i
    else:
        ans = max(ans, i - first[j] - 1)
return ans
```

The invariant after processing position `i` is that `ans` is the maximum gap over all equal-character pairs whose right endpoint is at most `i`. For a new occurrence at `i` of character `c`, every new pair is `(p, i)` where `p` is some earlier occurrence of `c`; since `i - p - 1` decreases as `p` grows, the earliest occurrence maximizes the gap, and `first[c]` is exactly that earliest position. Pairs of other characters are unaffected, so the invariant is maintained. After the scan it covers all pairs, giving the global maximum. Returning `-1` when no pair exists matches the requirement.

## Complexity

- **Time:** $O(n)$ - one pass over the string with constant work per character.
- **Space:** $O(1)$ - a fixed array of 26 entries.

## Edge cases

- No repeated character (`"cbzxy"`): the answer stays `-1`.
- Adjacent repeats (`"aa"`): the gap is empty, so the answer is `0`, not `-1` - a repeat was found.
- Length one: no pair, returns `-1`.
- Several repeats of the same letter: the first and last occurrence give the widest gap, and the running maximum finds it.
- A repeat with other letters in between (`"abca"`): returns `2`, the count of `"bc"`.
- Uppercase or other symbols would break the 26-slot indexing, but the constraints guarantee lowercase English letters.
