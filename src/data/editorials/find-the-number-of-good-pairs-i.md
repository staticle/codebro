We need the number of index pairs `(i, j)` such that `nums1[i] % (nums2[j] * k) == 0`. Both arrays have at most 50 elements, so there are at most 2500 pairs. The trap is reaching for factorization or hashing when a double loop is already fast enough - or testing `nums1[i] % nums2[j] == 0` and forgetting the factor `k`. For example, with `nums1 = [1, 2, 4, 12]`, `nums2 = [2, 4]` and `k = 3`, only `12` is divisible by `2 * 3` and `4 * 3`, giving 2 pairs.

## Approach

- Enumerate every `x` from `nums1` and every `y` from `nums2`.
- Count the pair when `x % (y * k) == 0`.

```text
ans = 0
for x in nums1:
    for y in nums2:
        if x % (y * k) == 0:
            ans += 1
return ans
```

The loop visits every index pair exactly once - each `(i, j)` is reached in exactly one iteration of the two nested loops - and the tested condition is the definition of a good pair, so the counter equals the total number of good pairs. Every value is positive, so `y * k` is at least 1 and the modulo is always well defined; values are at most 50 and `k` at most 50, so `y * k` fits easily in a machine integer.

## Complexity

- **Time:** `O(n m)` - at most 2500 iterations.
- **Space:** `O(1)` beyond the inputs.

## Edge cases

- `k = 1`: the condition reduces to plain divisibility.
- `y * k > x`: the remainder is `x` itself, which is positive, so the pair never counts.
- Duplicates at different indices count separately.
- `x = 1` can only pair with `y * k = 1`, i.e. `y = 1` and `k = 1`.
- The answer is at most `n * m = 2500`, so it always fits in a 32-bit integer.
