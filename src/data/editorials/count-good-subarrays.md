A subarray is good when the OR of its elements equals one of its own elements. With $n$ up to $10^5$, checking all $O(n^2)$ subarrays - each OR computable in $O(1)$ from a prefix-style scan - is too slow, and recomputing ORs per subarray is worse. The reference solution counts every good subarray exactly once by attributing it to a canonical element and bounding it with two monotonic-stack passes.

## The key observation

The OR of a subarray equals one of its elements exactly when that element's bits are a superset of every other element's bits - then the element *is* the OR. So a good subarray is one where some element bit-covers all the others. Many subarrays can share the same OR value (duplicates of it), so the count needs a canonical witness: the leftmost index whose value equals the OR. Once that index $i$ is fixed, the subarray is good iff every element between its ends is a bit-subset of `nums[i]`, which turns into a left boundary and a right boundary computable by stacks.

## Approach

- Left pass: keep a stack of indices; before recording $i$, pop while the top has value strictly less than `nums[i]` and is a bit-subset of it. Then `l[i]` is the surviving stack top (or -1) - the nearest earlier barrier.
- Right pass: symmetric, scanning backwards; pop while the top is a bit-subset of `nums[i]` (no value condition). Then `r[i]` is the surviving top (or $n$).
- Answer: $\sum_i (i - l[i]) \cdot (r[i] - i)$ - left endpoints in `(l[i], i]` times right endpoints in `[i, r[i])`.

```text
l = [-1]*n; stk = []
for i, x in nums:
    while stk and nums[stk[-1]] < x and (nums[stk[-1]] | x) == x: stk.pop()
    l[i] = stk[-1] if stk else -1; stk.append(i)
r = [n]*n; stk = []
for i from n-1 down to 0:
    while stk and (nums[stk[-1]] | nums[i]) == nums[i]: stk.pop()
    r[i] = stk[-1] if stk else n; stk.append(i)
return sum((i - l[i]) * (r[i] - i) for i in 0..n-1)
```

Every element strictly between `l[i]` and `i` was popped or never blocked `i`, meaning each has value less than `nums[i]` and is a bit-subset; likewise everything between `i` and `r[i]` is a bit-subset. So each counted subarray has OR exactly `nums[i]` and is good. Conversely, for a good subarray with OR $v$, let $i$ be its leftmost index of value $v$: earlier elements are bit-subsets of $v$ with strictly smaller value (equality would contradict leftmost-ness), so they are never barriers and `l[i] < s`; later elements are bit-subsets, so `r[i] > e`. The subarray is counted at `i` and nowhere else, since any other index in it fails the left-boundary test against an earlier equal value. The strict `<` in the left pass keeps equal values as barriers, while the right pass pops them - together they elect the leftmost witness exactly once.

## Complexity

- **Time:** `O(n)` - each index is pushed and popped once per pass.
- **Space:** `O(n)` for the stacks and boundary arrays.

## Edge cases

- Single elements: every `[i, i]` has OR equal to itself, contributing $n$.
- All-equal arrays: every subarray is good; the tie-break rules still count each once.
- Zeros: `0 | x == x`, so a zero never blocks and is always covered.
- Values with disjoint bits, e.g. `[4,2,3]`: only subarrays whose OR equals a member count; the answer is 4.
- Products reach about $n^2/2$, so accumulate in 64-bit integers.
