Delete the minimum number of characters from `s` so that no three consecutive characters are equal, and return the result; the answer is unique. With $|s|$ up to $10^5$, the naive trap is to delete offending triples one at a time with string splicing - each deletion copies the string, giving $O(n^2)$.

## The key observation

A string is fancy exactly when every maximal run of equal characters has length at most two. Deletions inside one run never affect another run, and from a run of length $L$ any fancy result must drop at least $L - 2$ characters. Keeping exactly two characters per run is therefore both necessary and sufficient - and since the kept characters are identical, the final string is unique.

## Approach

One left-to-right pass, appending a character unless it would be the third equal one in a row. The check looks at the two original characters before position $i$: inside a run the first two positions are always kept ($i < 2$, or the predecessor differs), while every later position sees two equal predecessors and is dropped.

```text
ans = []
for i, c in enumerate(s):
    if i < 2 or c != s[i - 1] or c != s[i - 2]:
        ans.append(c)
return "".join(ans)
```

Within a maximal run the condition keeps exactly its first two characters: for the third and every later one, both `s[i-1]` and `s[i-2]` equal `c`. Different runs are separated by a character change, which resets the condition, so each run independently ends up with two characters (or its original one). The output therefore has no run of three, and it deletes exactly $L-2$ characters from each run of length $L \ge 2$ - the minimum possible - so it is optimal.

## Complexity

- **Time:** $O(n)$ - one pass with constant work per character.
- **Space:** $O(n)$ for the output ($O(1)$ extra).

## Edge cases

- Length $1$ or $2$: returned unchanged.
- `"aaa"` becomes `"aa"`; `"aaaaa"` becomes `"aa"`.
- `"leeetcode"` becomes `"leetcode"`.
- `"aaabaaaa"` becomes `"aabaa"`.
- A string with no runs, like `"abab"`: unchanged.
