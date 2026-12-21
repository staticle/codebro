Sum the widths (max minus min) of every non-empty subsequence of `nums`, modulo `10^9 + 7`. With up to 10^5 elements there are 2^n subsequences, so enumeration is hopeless - the trap is any approach that materializes subsequences or tracks a width per subsequence. The width depends only on the two extreme elements, which suggests counting how often each element is an extreme.

## The key observation

Sort the array. For a subsequence, the maximum is the value at its largest chosen index and the minimum at its smallest. Index `i` (0-based) is the largest index of exactly `2^i` subsequences - pick any subset of `0..i-1` - and the smallest index of exactly `2^(n-1-i)` - pick any subset of `i+1..n-1`. So the total is

`sum over i of nums[i] * (2^i - 2^(n-1-i))`.

Duplicates need no special case: each subsequence is still an index subset, and the sorted extremes are its max and min values whatever their ties.

## Approach

- Sort `nums` ascending.
- Keep `p = 1` (which is `2^i` at the start of iteration `i`).
- For each `i`, add `(nums[i] - nums[n - 1 - i]) * p` to the answer, reducing modulo `10^9 + 7`; in fixed-width languages add the modulus to keep the term non-negative.
- Double `p` modulo the modulus.

```text
sort(nums)
ans = 0
p = 1
for i in 0..n-1:
    ans = (ans + (nums[i] - nums[n-1-i]) * p) mod MOD
    p = (2 * p) mod MOD
return ans
```

At the start of iteration `i`, `p = 2^i mod MOD`. The positive term counts `nums[i]` as a maximum over `2^i` subsequences; the negative term counts `nums[n-1-i]` as a minimum over `2^i` subsequences, since its index is `n-1-i` and it is the smallest index in `2^(n-1-(n-1-i)) = 2^i` subsets. Every subsequence with at least two elements has both a max and a min and is counted once in each sum, so its width `max - min` is exactly what the two counts contribute; single-element subsequences get `nums[i] - nums[i] = 0`. Summing gives the required total, and all arithmetic is valid modulo the prime.

## Complexity

- **Time:** `O(n log n)` - dominated by sorting; the scan is linear.
- **Space:** `O(1)` extra beyond the sort (or `O(n)` depending on the sort implementation).

## Edge cases

- `n = 1`: the only subsequence has width 0.
- All elements equal: every width is 0.
- Duplicates mixed with distinct values: sorting keeps the count formula correct.
- Narrow 32-bit types: the product `(value difference) * p` overflows `int`, so the reference uses 64-bit accumulators.
- The difference can be negative in the paired form; Java and C++ add `MOD` before reducing, while Python's `%` already returns a non-negative result.
