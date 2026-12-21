You must find the length of the longest strictly increasing subsequence whose bitwise AND of all elements is non-zero. With `n` up to 10^5 and values below $2^{30}$, a DP over possible AND values has $2^{30}$ states and is out of the question, and simply filtering out zeros before one LIS pass is wrong because the surviving elements may not share a bit. The reference solution iterates over bits instead.

## The key observation

A set has non-zero AND exactly when some bit position is set in every element. So fix a bit `i`: the valid candidates are precisely the elements with bit `i` set, and among them any strictly increasing subsequence works. The answer is the maximum over all 30 bit positions of the LIS of the filtered array.

## Approach

1. Implement strict LIS with the patience/tails method: for each value `x`, binary-search the first tail `>= x` (`lower_bound`, i.e. bisect left) and replace or extend.
2. For each bit `i` from 0 up to the bit length of `max(nums)`, filter `nums` to elements with bit `i` set and compute their LIS.
3. Return the maximum, which is 0 when no element is non-zero.

```text
lis(arr):
    g = []
    for x in arr:
        j = lower_bound(g, x)
        replace g[j] with x, or append if j == len(g)
    return len(g)

ans = 0
for i in 0 .. bit_length(max(nums)) - 1:
    ans = max(ans, lis([x for x in nums if bit i of x is set]))
return ans
```

The correctness is a two-way match. Any valid subsequence has some common bit `i`, so it is a strictly increasing subsequence of the bit-`i` filtered array and is therefore counted by that pass. Conversely, every element of the filtered array carries bit `i`, so any strictly increasing subsequence of it has AND at least $2^i$, hence non-zero, and is a legitimate candidate. Maximizing over bits therefore lands exactly on the optimum. Using `lower_bound` rather than the right variant replaces the first tail that is `>= x`, keeping the tails array strictly increasing - duplicates do not extend a strictly increasing subsequence.

## Complexity

- **Time:** $O(30 \cdot n \log n)$ - one filtered LIS per bit.
- **Space:** $O(n)$ for the filtered array and tails.

## Edge cases

- All zeros: `max(nums)` has bit length 0, the loop never runs, answer is 0.
- Zeros are excluded from every filter and never contribute.
- Duplicate values: strict LIS counts each distinct value chain once.
- A single non-zero element gives length 1.
- Bits above the maximum value's bit length are set in no element and need no pass.