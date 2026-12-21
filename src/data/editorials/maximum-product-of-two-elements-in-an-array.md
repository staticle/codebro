Pick two different indices and maximize `(nums[i] - 1) * (nums[j] - 1)`. With `n <= 500` the reference simply tries every pair - about 125,000 checks - so no clever structure is needed. The traps are using one index twice, assuming the two best values are adjacent, or sorting the wrong way and taking the two smallest. There is also a clean shortcut worth knowing: since every value is at least 1, both factors are nonnegative, so the product is maximized by the two largest elements.

## Approach

1. Start `ans = 0`.
2. For every `i`, and every `j > i`, compute `(nums[i] - 1) * (nums[j] - 1)` and keep the maximum.
3. Return `ans`.

```text
ans = 0
for i = 0 .. n-1:
    for j = i+1 .. n-1:
        ans = max(ans, (nums[i] - 1) * (nums[j] - 1))
return ans
```

The inner loop starts at `i + 1`, so the double loop visits every unordered pair of distinct indices exactly once, and the candidate expression is exactly the quantity being maximized. The running maximum is therefore the true maximum. Initializing to 0 is safe because each factor is at least 0. Moreover, `(a-1)(b-1)` is nondecreasing in each factor over nonnegative values, so the maximum is attained at the two largest elements - a single scan tracking the top two gives the same answer in linear time.

## Complexity

- **Time:** $O(n^2)$ as written; $O(n)$ with the two-largest shortcut.
- **Space:** $O(1)$.

## Edge cases

- `n == 2`: the only pair is used.
- Duplicate maxima `[5,5]`: distinct indices are still required, and the pair gives 16.
- All ones: every product is 0.
- A one and a large value: the factor 0 forces the product to 0.
- The two largest values need not be adjacent - the brute force does not care, and the shortcut must track them by value, not position.
