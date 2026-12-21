For each index `i`, compute the sum of `|nums[i] - nums[j]|` over all `j != i`. The array is sorted in non-decreasing order, and `n` can be $10^5$, so the naive double loop is $O(n^2)$ - around $10^{10}$ operations - and will not finish. The trap is to recompute the sum for every index instead of reusing the work between neighbouring indices.

## The key observation

Sortedness removes the absolute values. For a fixed `x = nums[i]`, every element to its left is at most `x`, and every element to its right is at least `x`. So the absolute difference splits into two signed sums, each computable from prefix and total sums in constant time.

## Approach

Keep the total sum `s` of the array and a running prefix sum `t` of the elements before `i`. Then:

- Left part, `i` elements: `sum(x - nums[j]) = i * x - t`.
- Right part, `n - i` elements including `x` itself: `sum(nums[j] - x) = (s - t) - x * (n - i)`.

Adding them gives `result[i] = i * x - t + s - t - x * (n - i)`, then `t += x` for the next index. The element `x` contributes 0 to the right part, so including it there is harmless.

```text
s = sum(nums)
t = 0
result = []
for i, x in enumerate(nums):
    v = x * i - t + s - t - x * (len(nums) - i)
    result.append(v)
    t += x
return result
```

The formula is exact because the sorted order guarantees the sign of every difference: for `j < i`, `|x - nums[j]| = x - nums[j]`, and for `j >= i`, `|x - nums[j]| = nums[j] - x`. The left sum uses the prefix sum of the first `i` elements; the right sum uses the remaining total `s - t` and subtracts `x` once per element. Each index is computed independently from the same two running values, so one pass fills the whole answer. No approximation or greedy choice is involved - it is the definition of the sum, rewritten.

## Complexity

- **Time:** `O(n)` - one pass, constant work per index.
- **Space:** `O(1)` extra besides the returned array.

## Edge cases

- All elements equal: every result is 0.
- Two elements `[a, b]`: both entries are `b - a`.
- Duplicates: the sign argument still holds with equality, and differences are 0.
- Large values: the sums can reach about $10^9$, so use 64-bit arithmetic in languages with 32-bit integers.
- `n` at its maximum: the linear pass is the only viable option.
