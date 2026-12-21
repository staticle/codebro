Given an array of positive integers, choose two different elements whose largest digit is the same and maximize their sum; return `-1` if no such pair exists. With $n \le 100$ and values up to $10^4$, the trap is pairing by value or by digit count instead of by the largest digit.

## Approach

Brute-force every pair, compare the maximum digit of the two numbers, and keep the best sum. The reference computes the maximum digit with a digit loop (or `max(str(x))` in Python). With $n \le 100$ there are at most $4950$ pairs, so the quadratic scan is far cheaper than any bookkeeping: a hash map from largest digit to the two largest values seen would also work, but the pairwise version needs no extra state and directly matches the definition.

```text
ans = -1
for i = 0 .. n-1:
    for j = i+1 .. n-1:
        if maxDigit(nums[i]) == maxDigit(nums[j]):
            ans = max(ans, nums[i] + nums[j])
return ans
```

Every pair of indices is examined exactly once, so every pair with equal largest digits is a candidate and no other pair is. The running maximum is therefore the required maximum sum, and it stays `-1` exactly when no valid pair exists.

## Complexity

- **Time:** $O(n^2 \cdot d)$ with $d \le 5$ digits per number.
- **Space:** $O(1)$ extra.

## Edge cases

- No two numbers share a largest digit: `-1`.
- Identical values: they are a valid pair and their sum is doubled; the pair must use two different indices even when the values are equal.
- All numbers share a largest digit: the answer is the sum of the two largest values.
- Single-digit numbers: the largest digit is the number itself.
- `10000`: largest digit is $1$.
- Two numbers can share the largest digit while differing in length, e.g. `9` and `19`.
