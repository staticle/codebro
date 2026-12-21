You may only increment elements, one at a time, and want the array strictly increasing with the fewest increments. With `n` up to 5000 and values up to `10^4`, brute force over target arrays is out of the question, and even a "fix each inversion independently" idea misses that raising one element also raises the floor for everything after it. The constraint that matters is that increments are the only move: an element can never be lowered, so each position has a hard lower bound imposed both by its own value and by its predecessor.

## The key observation

Suppose the first `i` elements are already fixed to some valid, strictly increasing values. Then the final value at position `i` should be as small as possible: a larger value costs more now and only tightens the requirement `nums[i+1] > nums[i]` for the rest. So the optimal final value is the smallest one that is valid:

$$a_0 = nums[0], \qquad a_i = \max(nums[i],\ a_{i-1} + 1)$$

and the answer is $\sum (a_i - nums[i])$.

## Approach

The reference sweeps left to right, keeping `mx`, the final value of the previous element (starting at `0`, which is below every allowed `nums[i]`, so the first element is never raised).

1. For each value `v`, the minimum legal value is `mx + 1`.
2. If `v` is already at least that, no operations are needed and it becomes the new `mx`.
3. Otherwise raise it to `mx + 1`, adding `mx + 1 - v` operations, and set `mx` to that value.

```text
ans = 0
mx = 0
for v in nums:
    ans += max(0, mx + 1 - v)
    mx = max(mx + 1, v)
return ans
```

The invariant is that after processing a prefix, `mx` is the *minimum possible* final value of its last element across all strictly increasing completions of that prefix, and `ans` is the cost of achieving it. The base case holds because `0` is below every element. For the step, any valid completion has final value at least `nums[i]` and at least `mx + 1` (strict increase), so it is at least `max(nums[i], mx + 1)` - exactly what the greedy picks. Since the cost is a sum of independent per-position surpluses and each is pointwise minimized, the greedy total is minimal. Raising an element more than necessary could never reduce later costs, because later floors only grow with it.

## Complexity

- **Time:** `O(n)` - one pass with constant work per element.
- **Space:** `O(1)` - just the running maximum and total.

## Edge cases

- A single element is trivially increasing: `0`.
- An already strictly increasing array needs nothing: every `v > mx`.
- All equal values, e.g. `[1,1,1]`: raises to `1, 2, 3`, costing `0 + 1 + 2 = 3`.
- A big drop, e.g. `[5, 1]`: the second element must reach `6`, costing `5`.
- Duplicates after a large element compound: `[1, 1, 1]` after `[100]` keeps lifting by the running maximum, which the `mx` update handles.
- Values are positive, so the `mx = 0` seed is always below the first element.
