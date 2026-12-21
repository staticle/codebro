You are given `nums` (`n <= 10^5`, `nums[i] <= 10^9`). Build `prefixGcd[i] = gcd(nums[i], max(nums[0..i]))`, sort it, then pair the smallest unpaired element with the largest, summing the gcd of each pair; the middle element of an odd-length array stays unpaired. Return the sum. The trap is trying to simulate the pairing with a deque or recompute prefix maxima repeatedly; both the construction and the pairing are linear once the array is sorted.

## Approach

1. Sweep `nums` once, keeping a running maximum `mx`; set `prefixGcd[i] = gcd(nums[i], mx)`.
2. Sort `prefixGcd`.
3. For `i = 0 .. n/2 - 1`, add `gcd(prefixGcd[i], prefixGcd[n - 1 - i])` to the answer.

```text
gcdSum(nums):
    mx = 0; g = []
    for x in nums:
        mx = max(mx, x)
        g.append(gcd(x, mx))
    sort(g)
    ans = 0
    for i = 0 .. n/2 - 1:
        ans += gcd(g[i], g[n - 1 - i])
    return ans
```

The sweep produces exactly the defined `prefixGcd`: the running maximum is the prefix maximum, and the gcd is taken per index. Sorting arranges the values so that the `i`-th smallest pairs with the `i`-th largest, which is precisely the "smallest unpaired, largest unpaired" rule applied repeatedly; the loop bound `n/2` leaves the middle element unpaired when `n` is odd, matching the statement. Each gcd costs `O(log max)`, and the sum can reach `10^14`, so the accumulator must be 64-bit.

## Complexity

- **Time:** `O(n log n + n log V)` - sorting plus `n/2` gcd computations.
- **Space:** `O(n)` for the array.

## Edge cases

- `n == 1`: no pairs form, answer 0.
- All values equal: every `prefixGcd` equals that value, and each pair contributes the value.
- Odd `n`: the middle element is ignored by the loop bound.
- Values up to `10^9`: use 64-bit sums.
- `nums` already sorted or reverse sorted: the construction is unchanged; only the pairing order matters.