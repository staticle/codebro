Three strings, and one operation deletes the rightmost character of one of them - but a string may never be emptied. Make all three equal with the fewest operations, or return `-1`. Since only rightmost deletions are allowed, every string can only shrink to one of its prefixes, so the final common string must be a common prefix. The traps are equalizing pairwise (trimming the two longest down to the shortest) without checking that the shortest is actually a prefix of both, and forgetting that the empty string is forbidden.

## The key observation

Let `i` be the length of the longest common prefix of the three strings. Any common final string is a common prefix of length `k <= i`, and reaching it costs `(|s1| - k) + (|s2| - k) + (|s3| - k) = total - 3k`. That cost decreases as `k` grows, so the best choice is the longest common prefix, `k = i`. If `i = 0` - the first characters already differ - the only common prefix is the empty string, which is not allowed, so the answer is `-1`.

## Approach

Scan the three strings in parallel up to the shortest length, stopping at the first mismatch, then compute the cost from the total length.

```text
total = |s1| + |s2| + |s3|
n = min(|s1|, |s2|, |s3|)
i = 0
while i < n and s1[i] == s2[i] and s2[i] == s3[i]:
    i += 1
if i == 0:
    return -1
return total - 3 * i
```

If the loop finishes without a mismatch, `i = n` and the shortest string is itself the common prefix; no deletion happens on it and the cost is `total - 3n`.

Every reachable equal string is a common prefix of length `k`, at cost exactly `total - 3k` - deletions are independent per string and you delete exactly the suffix beyond position `k` in each. Since `total - 3k` is strictly decreasing in `k`, the maximal feasible `k = i` is optimal, and the case `i = 0` correctly reports impossibility because a length-zero result would require emptying strings.

## Complexity

- **Time:** `O(min(|s1|, |s2|, |s3|))` - a single parallel scan.
- **Space:** `O(1)`.

## Edge cases

- Already equal: the scan reaches `n` and the cost is `total - 3n = 0`.
- One string is a prefix of the others: the cost deletes nothing from it.
- First characters differ: `-1`, even if the strings are otherwise similar.
- Same first character but divergence later: the common prefix is non-empty and the answer is `total - 3i`.
- A string of length 1: it can never shrink, so it must be part of the common prefix or the answer is `-1`.
- All three identical single characters: `i = 1` and the cost is `0`.
