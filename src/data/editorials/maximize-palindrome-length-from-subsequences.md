Given `word1` and `word2`, pick a non-empty subsequence of each, concatenate them in that order, and make the result a palindrome; return the maximum length. Enumerating subsequences is exponential, and computing the longest palindromic subsequence of each word separately misses the point: the palindrome may pair characters across the two words, and the concatenation order forbids pairing a `word2` character as the left half with a `word1` character as the right half.

## The key observation

Let `s = word1 + word2` and let `c = len(word1)` be the split. Every valid construction is a palindromic subsequence of `s` that uses at least one character from each side of the split - both chosen subsequences are non-empty and all of `word1` precedes all of `word2`. Conversely, any palindromic subsequence using both sides splits at the boundary into a non-empty subsequence of `word1` followed by a non-empty subsequence of `word2`. So the task is: the longest palindromic subsequence of `s` that crosses the split.

A crossing palindrome has its first character on the left and its last on the right (all left characters come first), so its outermost pair `(i, j)` satisfies `i < c <= j` and `s[i] == s[j]`. It is therefore enough to run the standard interval LPS DP and, whenever a matching pair straddles the boundary, record `f[i][j]`.

## Approach

`f[i][j]` is the LPS length of `s[i..j]`, with `f[i][i] = 1`. Iterate `i` from `n-2` down to 0 and `j` from `i+1` up to `n-1`:

- if `s[i] == s[j]`, set `f[i][j] = f[i+1][j-1] + 2`, and if `i < c <= j`, update the answer with `f[i][j]`;
- otherwise set `f[i][j] = max(f[i+1][j], f[i][j-1])`.

```text
s = word1 + word2; n = len(s); c = len(word1)
f = [[0]*n for _ in range(n)]
for i in 0..n-1: f[i][i] = 1
ans = 0
for i = n-2 down to 0:
    for j = i+1 to n-1:
        if s[i] == s[j]:
            f[i][j] = f[i+1][j-1] + 2
            if i < c <= j: ans = max(ans, f[i][j])
        else:
            f[i][j] = max(f[i+1][j], f[i][j-1])
return ans
```

For `f[i][j]` itself: wrapping any palindrome of `s[i+1..j-1]` with matching endpoints is legal, giving the lower bound. For the upper bound when `s[i] == s[j]`: take a longest palindrome; if it avoids `i`, it either lies in the inner range or uses `j`, in which case its first character (equal to `s[j]`) can be moved to `i`; then its last character can be moved to `j`, and removing both ends leaves a palindrome in the inner range. So `f[i][j] <= f[i+1][j-1] + 2`. When the endpoints differ, any palindrome omits at least one of them, hence the max of the two shorter intervals. Finally, every crossing palindrome is counted at its outermost pair, and only crossing palindromes are counted, so `ans` is exactly the best valid construction length - 0 if no character pair crosses.

## Complexity

- **Time:** `O(N^2)` for `N = len(word1) + len(word2)`, the two nested loops over intervals.
- **Space:** `O(N^2)` for the DP table.

## Edge cases

- No character appears in both words (`"aa"`, `"bb"`): no pair straddles the boundary, so the answer is 0.
- Exactly one shared character: the answer is 2.
- All characters identical: the answer is `N`, the whole string.
- A long palindrome entirely inside one word: deliberately not counted, since both subsequences must be non-empty.
- One-character words: the single table entry handles the boundary check directly.
