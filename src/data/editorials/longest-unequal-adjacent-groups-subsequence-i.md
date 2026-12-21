`groups` is binary and we want the longest subsequence of `words` whose adjacent picks come from different groups. The subtlety is that "subsequence" allows skipping, which invites an `O(n^2)` DP or a greedy that scans for the next opposite value. Neither is necessary: the structure of a binary array makes the answer exactly the first element of every maximal run of equal values. The reference computes it in one pass.

## The key observation

Split `groups` into maximal blocks of equal values, e.g. `[1,0,1,1]` becomes `1 | 0 | 11`. Any alternating subsequence can take at most one element from each block: two picks from the same block have only same-group elements between them, so they would end up adjacent in the subsequence with equal groups. And taking exactly one from each block (the first element, say) is always valid, because consecutive blocks have different values. So the maximum length is the number of blocks, and the answer is one element per block.

## Approach

- Walk `i` from `0` to `n - 1`.
- Include `words[i]` when `i == 0` or `groups[i] != groups[i - 1]` - that is, when it starts a new block.
- Return the collected words.

```text
ans = []
for i in 0 .. n-1:
    if i == 0 or groups[i] != groups[i-1]:
        ans.append(words[i])
return ans
```

The invariant is that `ans` contains exactly one word per completed block so far, and its groups alternate. When `groups[i] != groups[i-1]`, index `i` begins a new block whose group differs from the last included one, so appending keeps the alternation; when the values are equal, `i` is inside the current block and appending it would repeat a group. Since blocks alternate by definition, the final list alternates and its length equals the block count, which is the upper bound argued above - hence it is optimal. The problem accepts any longest subsequence, and this picks the first of each block.

## Complexity

- **Time:** `O(n)` - one pass over `groups`.
- **Space:** `O(1)` beyond the output.

## Edge cases

- `n = 1`: returns `[words[0]]`.
- All groups equal: one block, returns one word.
- Groups already alternating (`[0,1,0,1]`): every word is included.
- Long runs like `[0,0,0]` followed by `[1]`: only the first zero and the one are kept.
- Any answer with the maximum length is accepted, so the choice of block representatives is free.
