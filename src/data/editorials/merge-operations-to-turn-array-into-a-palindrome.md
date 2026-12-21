Adjacent elements can be replaced by their sum, any number of times; return the minimum number of such merges that makes the array a palindrome. With $n$ up to $10^5$, exploring merge orders is hopeless. The useful reframing is that merging is associative: a final element is always the sum of one contiguous block, so the task is to partition the array into blocks whose sums read the same from both ends. The trap is simulating merges from one side only, or treating it as a general palindrome-edit problem.

## The key observation

Compare the two ends of the final palindrome: its first block and last block must have equal sums. Growing blocks from both ends, whenever the current left sum is smaller than the right sum, the left block cannot be finished yet - matching it would require cutting the right block short - so the only productive move is to absorb the next element on the left. Symmetrically for the right. When the sums are equal, that pair of blocks can be closed and both pointers move inward.

## Approach

Keep pointers `i` and `j` and running sums `a = nums[i]`, `b = nums[j]`. While `i < j`: if `a < b`, merge the next left element into `a`; if `b < a`, merge the next right element into `b`; otherwise advance both pointers and reset `a` and `b` to the new boundary elements. Count every merge.

```text
i = 0, j = n - 1
a = nums[i], b = nums[j]
ans = 0
while i < j:
    if a < b:
        i += 1; a += nums[i]; ans += 1
    elif b < a:
        j -= 1; b += nums[j]; ans += 1
    else:
        i += 1; j -= 1
        a = nums[i]; b = nums[j]
return ans
```

Invariant: the elements outside `[i, j]` are already partitioned into matching block pairs of equal sums, and `a`, `b` are the sums of the current unfinished blocks. Closing a pair at equality is valid - the two outer blocks match - and closing as early as possible leaves the largest possible middle. When `a < b`, any completion pairs the left block with a right block summing to `a`, splitting off part of the current right block; that split-off part still needs a partner further left, which costs at least as many merges as extending the left block to `b`. Extending the smaller side is never worse, so by induction the greedy count is minimal.

## Complexity

- **Time:** $O(n)$ - every iteration advances `i` or `j`.
- **Space:** $O(1)$ - four variables.

## Edge cases

- `n = 1`: already a palindrome, 0.
- `n = 2`: 0 if equal, otherwise 1.
- All elements equal: 0.
- `[1, 2, 3, 4]`: 3 merges collapse everything to `[10]`.
- Blocks meeting exactly: when the pointers become adjacent or equal after a matched pair, the loop stops without extra merges.
- Wildly unequal values: `[1, 1, 1000]` needs 2 merges on the left, while `[1000, 1, 1000]` needs none.
