For an array `arr`, define `conver[i] = arr[i] + max(arr[0..i])` and the score as the sum of `conver`. Return, for every prefix `nums[0..i]`, that prefix's score. With `n <= 10^5` and values up to `10^9`, recomputing each prefix from scratch is `O(n^2)` and the sums outgrow 32-bit integers - a score can reach about `2 * 10^14`.

## The key observation

Extending a prefix by one element does not change any earlier conversion value: for `j < i`, `max(nums[0..j])` is the same whether or not `nums[i]` exists. So the conversion array of prefix `i` is the conversion array of prefix `i-1` plus one new term, `nums[i] + max(nums[0..i])`, and the score is the previous score plus that term. A running maximum and the previous score are all that is needed.

## Approach

```text
findPrefixScore(nums):
    ans = array of length(nums)
    mx = 0
    for i, x in enumerate(nums):
        mx = max(mx, x)
        ans[i] = x + mx + (0 if i == 0 else ans[i-1])
    return ans
```

Invariant after iteration `i`: `mx = max(nums[0..i])` and `ans[i]` equals the score of the prefix `nums[0..i]`, i.e. the sum over `j <= i` of `nums[j] + max(nums[0..j])`. Base: `i = 0`, `mx = nums[0]` and `ans[0] = 2 * nums[0]`, the conversion array `[2 * nums[0]]` summed. Step: `mx` updates to the new prefix maximum, and by the key observation the previous score already covers all earlier conversion terms of the extended prefix, so adding `x + mx` yields the new score. The initial `mx = 0` is safe because the values are positive; with negatives it would have to start at the first element or `-infinity`.

## Complexity

- **Time:** `O(n)` - one pass, constant work per element.
- **Space:** `O(n)` for the output (`O(1)` extra).

## Edge cases

- Single element `[2]`: `[4]`.
- Non-increasing input: `mx` stays at the earlier peak, but every term still adds `x + mx`.
- Repeated maxima: `mx` does not change and the score keeps growing.
- Overflow: the Java reference uses `long[]`; JS doubles are exact below `2^53 ≈ 9 * 10^15`, and the maximum score `10^5 * 2 * 10^9 = 2 * 10^14` fits.
- Negative values would break `mx = 0`; the constraints exclude them.
- The output has the same length as the input - every prefix gets a score.
