Return the lexicographically smallest subsequence of `s` that contains every distinct character exactly once. Sorting the distinct letters is not enough - the result must be a subsequence, so it has to respect the order in `s`. A plain greedy "take the smallest available letter" can also fail: taking a letter too early may strand another letter that only appears before it. The constraint that saves the greedy is knowing which letters still appear later.

## Approach

Precompute the last occurrence of each character, then build the answer with a monotonic stack:

1. `last[c]` is the final index of `c` in `s`.
2. Scan `s` left to right. If the current character is already on the stack, skip it - it is present exactly once already.
3. Otherwise, while the stack is non-empty, its top is larger than the current character, and the top appears again later (`last[top] > i`), pop the top and mark it as absent. The popped character will be re-added at its later occurrence, and putting the smaller current character here gives a smaller result.
4. Push the current character and mark it present.

```text
last = { c: last index of c in s }
stk = []
present = set()
for i, c in enumerate(s):
    if c in present:
        continue
    while stk and stk[-1] > c and last[stk[-1]] > i:
        present.remove(stk.pop())
    stk.append(c)
    present.add(c)
return join(stk)
```

The pop condition is what keeps the result valid: a larger character is discarded only when a later copy exists, so the final stack can still contain every distinct character. The stack is always a subsequence of the prefix processed so far, and it contains no duplicates. Among all valid subsequences of that prefix, it maintains the lexicographically smallest one: whenever a smaller character arrives, every larger character that can be postponed is postponed, which improves the result at the earliest position where the two candidates differ. Characters that cannot be postponed (no later occurrence) stay, since dropping them would lose a required letter. At the end the whole string has been processed, all distinct characters are present exactly once, and the stack is minimal.

## Complexity

- **Time:** `O(n)` - each character is pushed once and popped at most once.
- **Space:** `O(26)` - the stack and the present set hold at most one copy of each letter, plus the `last` map.

## Edge cases

- Single character: returned as is.
- Already increasing, e.g. `"abc"`: no pops, returns `"abc"`.
- All identical, e.g. `"cccc"`: returns `"c"`.
- Repeats around a smaller letter, e.g. `"cbacdcbc"`: returns `"acdb"`.
