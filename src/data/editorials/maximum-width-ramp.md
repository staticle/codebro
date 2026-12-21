A ramp is a pair of indices `i < j` with `nums[i] <= nums[j]`, and its width is `j - i`; return the maximum width, or `0` when no ramp exists. With up to 50,000 elements, the naive double loop over all pairs is `O(n^2)`. A sort-based `O(n log n)` solution works, but the reference does it in `O(n)` with a monotonic stack.

## The key observation

Most indices are useless as a left end. If some earlier index `i'` has `nums[i'] <= nums[i]`, then `i` is dominated: every `j` that pairs with `i` also pairs with `i'`, and with a wider ramp. So the only left ends worth keeping are the prefix minima - indices whose value is strictly smaller than every value before them - which form a stack with strictly decreasing values and increasing indices.

Symmetrically, scan right ends from the right: the first (largest) `j` that can pair with a given stack index gives that index its best possible width, so the index can be popped for good.

## Approach

First pass, left to right: push index `i` only when the stack is empty or its top value is strictly greater than `nums[i]`. This builds the decreasing stack of candidate left ends.

Second pass, right to left:

- While the stack is non-empty and the top value is `<= nums[j]`, pop it and update the answer with `j - poppedIndex`.
- Stop as soon as the stack is empty; nothing left can improve the answer.

```text
stk = []
for i, v in enumerate(nums):
    if stk is empty or nums[stk.top()] > v:
        stk.push(i)

ans = 0
for j from n - 1 down to 0:
    while stk is not empty and nums[stk.top()] <= nums[j]:
        ans = max(ans, j - stk.pop())
    if stk is empty:
        break
return ans
```

Invariant: the stack always holds an increasing sequence of indices with strictly decreasing values. For a popped index `i`, the current `j` is the largest index that can pair with it: all larger `j` were processed earlier without satisfying `nums[j] >= nums[i]`, and future `j` are smaller. So the recorded width is the best possible for `i`.

Why is the overall answer optimal? Take any optimal ramp `(i*, j*)`. Either `i*` is on the stack, or it is dominated by some stack index `i' < i*` with `nums[i'] <= nums[i*]`. In both cases there is a stack index at most `i*` whose value is at most `nums[j*]`, so it is popped at some `j >= j*`, recording a width at least `j* - i*`. Hence the maximum found is at least the optimum, and every recorded pair is a valid ramp, so the two are equal.

## Complexity

- **Time:** `O(n)` - the first pass pushes each index once, and the second pass pops each index at most once, with an `O(n)` right-to-left scan.
- **Space:** `O(n)` - the stack, at most `n` indices.

## Edge cases

- Strictly decreasing input: nothing ever pops, the answer stays `0`.
- Strictly increasing input: only index `0` is on the stack, and it is popped at `n - 1`, giving width `n - 1`.
- All values equal: the strict push keeps only index `0`, which pairs with the last index - width `n - 1`.
- Duplicate values: the earliest equal index dominates later ones, which is why the push uses a strict `>`.
- `n = 2`: either the pair is a ramp (width 1) or it is not (width 0).
- Values may be `0`: only comparisons are used, so no sentinel is needed.
