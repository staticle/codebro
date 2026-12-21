You are given a string `s` of lowercase letters and an integer `k`, and must delete the fewest characters so that at most `k` distinct letters remain. The surviving string keeps its original order, but order is irrelevant here: a deletion removes one occurrence, and the only constraint is on how many different letters survive. With `s.length <= 16`, a bitmask over positions is feasible, and that is the naive trap - it treats the decision as per position, when it is really per letter. Enumerating subsets of the (up to 26) letters to delete is the other trap: 2^26 subsets for a string that may contain only a handful of distinct letters.

## The key observation

If a letter survives at all, keeping every occurrence of it is free: extra copies do not add a distinct letter. So an optimal answer is described by a set of at most `k` letters kept in full, and `deletions = n - kept occurrences`. Maximizing kept occurrences means keeping the `k` most frequent letters.

## Approach

Count the occurrences of each of the 26 letters, sort the counts, and sum the smallest `26 - k` of them - those are exactly the letters that must be dropped. Zero counts make this work uniformly when fewer than `k` letters are present: they sort first and contribute nothing.

```text
cnt = [0, 0, ..., 0]           # 26 counters
for c in s:
    cnt[c - 'a'] += 1

sort(cnt)                     # ascending
ans = 0
for i in 0 .. 26-k-1:
    ans += cnt[i]
return ans
```

The exchange argument is the invariant. Suppose a kept set contains letter `a` while a more frequent letter `b` is dropped. Swapping `a` for `b` keeps the number of distinct letters the same and keeps at least as many characters, so the answer does not get worse. Repeating the swap turns any optimal set into the `k` most frequent letters; hence the sum of the smallest `26 - k` counts is both achievable and minimal.

## Complexity

- **Time:** `O(n + 26 log 26)` = `O(n)` - one pass to count, then a constant-size sort.
- **Space:** `O(1)` - 26 counters.

## Edge cases

- Fewer than `k` distinct letters: every dropped count is zero, answer 0.
- `k >= 26`: nothing needs to be deleted.
- `k = 1`: keep only the most frequent letter.
- Ties in frequency: dropping either letter gives the same total.
- One repeated letter: answer 0.
