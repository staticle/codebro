In one round, every element whose current left neighbor is strictly greater than it disappears at once. Return how many rounds run before the array is non-decreasing. With `n` up to `10^5`, simulating round by round on a list is the naive trap: each round scans `O(n)` elements and an adversarial array can need `O(n)` rounds, giving `O(n^2)`.

## The key observation

An element is deleted in the first round in which its surviving left neighbor is greater than it. Deletions therefore form chains: if `nums[i] > nums[j]` with `j` to the right, `i` can only delete `j` after `j` has become adjacent, and the elements queued behind `j` keep disappearing at their own pace. A chain's length is what a monotonic stack exposes: scanning right to left, the stack keeps a non-increasing sequence of values (bottom to top), so when `nums[i]` arrives, every popped index `j` is a smaller element for which `i` is the nearest greater element on the left.

## Approach

- Walk `i` from `n - 1` down to `0`, keeping `dp[i]` and a stack of indices.
- While the stack top is strictly smaller than `nums[i]`, pop it. Popping `j` merges `j`'s chain into `i`'s: `dp[i] = max(dp[i] + 1, dp[j])`. The `+ 1` is one more round for the chain accumulated so far; `dp[j]` can dominate when `j`'s own tail is longer.
- Push `i` so it can be popped by a greater element further left.
- Return `max(dp)` - the longest chain is the last round in which anything is deleted.

```text
dp = [0] * n
stk = []
for i = n - 1 downto 0:
    while stk not empty and nums[i] > nums[stk.top]:
        j = stk.pop()
        dp[i] = max(dp[i] + 1, dp[j])
    stk.push(i)
return max(dp)
```

The stack invariant is that indices from bottom to top have non-increasing values, so after the pops the top is the nearest surviving element with value `>= nums[i]` - exactly the predecessor that will eventually delete `i`. `dp[i]` counts the rounds during which deletions dominated by `i` are still happening: each popped `j` either adds one busy round to the count built so far or brings `j`'s longer count of its own, and the recurrence keeps the better of the two. Simultaneous deletions are why the counts are not simply depths - in a strictly decreasing array every element pops exactly one neighbor and every `dp` is `1`. Every deletion is accounted for under some `i`, so the maximum busy count is the last round, i.e. the answer.

## Complexity

- **Time:** `O(n)` - each index is pushed once and popped at most once.
- **Space:** `O(n)` for the stack and the `dp` array.

## Edge cases

- Already non-decreasing: nothing is ever popped, all `dp` are `0`, answer `0`.
- Single element: answer `0`.
- All equal values: strict `>` never pops, answer `0`.
- Strictly decreasing: everything but the first element is removed in round one, so the answer is `1`.
- Duplicates such as `[5, 5, 3]`: the second `5` is not popped by the first (strict comparison), but it pops `3`, so the chain is counted once.
- Values up to `10^9` only matter for comparisons, never for arithmetic.
