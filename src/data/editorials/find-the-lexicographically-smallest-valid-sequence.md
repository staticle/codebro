Pick indices of `word1`, in ascending order, whose characters spell a string almost equal to `word2` - identical after at most one substitution - and return the lexicographically smallest index array among all valid ones. `word2` is shorter than `word1`, which can have `3 * 10^5` characters. The trap is a greedy scan that either spends the one substitution too early or takes a matching position that leaves no room for the rest; and note that the answer is the smallest *index array*, not the smallest string.

## The key observation

For each position `i` of `word1`, precompute `suf[i]`: the smallest index `j` such that `word2[j:]` is a subsequence of `word1[i:]`. Then a left-to-right scan can always tell whether a choice is safe. If `word1[i] == word2[j]`, taking `i` is free and never blocks a completion. Otherwise, `i` can be used as the single changed character exactly when the substitution has not been used yet and `suf[i+1] <= j+1` - the remainder of `word2` after `j` still fits in the rest of `word1`.

## Approach

Compute `suf` right to left by greedily matching `word2` from its end: `suf[m] = n`; for `i` from `m-1` down to 0, if `word2[j]` matches `word1[i]` advance `j` left, then `suf[i] = j+1`. Then scan forward with `j` = matched prefix length and a `changed` flag: take `i` when it matches `word2[j]`, or when `!changed && suf[i+1] <= j+1`; mark `changed` only in the second case; stop as soon as `j == n`.

```text
suf[m] = n
j = n - 1
for i = m-1 .. 0:
    if j >= 0 and word1[i] == word2[j]: j -= 1
    suf[i] = j + 1

ans = []
changed = false
j = 0
for i, c in enumerate(word1):
    if c == word2[j] or (not changed and suf[i+1] <= j+1):
        if c != word2[j]: changed = true
        ans.append(i)
        j += 1
        if j == n: return ans
return []
```

The invariant is that after each step the chosen prefix matches `word2[:j]`, using the substitution exactly when `changed` is set, and the remaining suffix can still complete it. `suf[i]` being minimal means `suf[i+1] <= j+1` is equivalent to `word2[j+1:]` being a subsequence of `word1[i+1:]`, so a mismatch is taken only when the rest is guaranteed. At each position the scan takes the earliest index that can still lead to a full answer, so the array is lexicographically smallest by induction; if `j` never reaches `n`, no valid sequence exists and `[]` is returned.

## Complexity

- **Time:** `O(m + n)` - one backward and one forward pass over `word1`.
- **Space:** `O(m)` for the `suf` array (plus the answer).

## Edge cases

- No completion (`"aaaaaa"`, `"aaabc"`): returns `[]`.
- `word2 = "ab"`, `word1 = "abc"`: returns `[0, 1]`, never `[0, 2]` or `[1, 2]`.
- A mismatch is only taken when the remainder fits without further changes.
- A one-character `word2`: the first matching index, or the first index when the substitution is still available, is returned immediately.
- `word1` contains extra characters after the match; they are simply skipped.
