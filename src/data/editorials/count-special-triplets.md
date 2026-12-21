Count index triples `i < j < k` with `nums[i] == nums[j] * 2` and `nums[k] == nums[j] * 2`. The trap is the triple loop - `O(n^3)`, or `O(n^2)` after fixing the middle - when `n` is `10^5`. Both outer values are tied to the middle one, so once the middle index is fixed the two sides are independent.

## The key observation

For a middle index `j` with value `x`, the left element must be `2x` somewhere before `j`, and the right element must be `2x` somewhere after. The number of triples with middle `j` is `left[2x] * right[2x]`, and summing over `j` counts every triple exactly once because each triple has a unique middle index.

## Approach

Precompute the frequency of every value in `right`. Sweep `j` left to right: remove `nums[j]` from `right` so it holds only indices greater than `j`, add `left[nums[j] * 2] * right[nums[j] * 2]` to the answer modulo `10^9+7`, then add `nums[j]` to `left`.

```text
right = frequency of every value in nums
left = empty
ans = 0
for x in nums:
    right[x] -= 1
    ans = (ans + left[2x] * right[2x]) mod 1e9+7
    left[x] += 1
return ans
```

At the top of each iteration `left` counts indices before `j` and `right` counts indices after `j`, because the current index is removed first. The product picks one left index and one right index independently, each satisfying the value condition, so it is exactly the number of triples whose middle is `j`. Every triple has one middle, so the sum is exact, with only the modulo applied afterwards.

## Complexity

- **Time:** `O(n)` expected with hash maps, or `O(n + max value)` with arrays.
- **Space:** `O(n)` for the two counters (or `O(max value)` for arrays).

## Edge cases

- Zeros: `2 * 0 = 0`, so any three zeros in order form a triple; the counters handle this without a special case.
- Many duplicates: counts can reach `10^5` each, so the product is up to `10^10` - use 64-bit before the modulo (Python is unbounded).
- `2x` beyond the value range: the lookup simply returns 0.
- A missing value on either side contributes nothing.
- `n = 3`: at most the single triple, counted when the middle is index 1.
