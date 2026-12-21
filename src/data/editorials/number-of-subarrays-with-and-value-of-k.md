Count subarrays whose bitwise AND is exactly `k`, with up to $10^5$ elements. There are $O(n^2)$ subarrays, so enumerating them is the naive trap. Prefix sums do not help either: AND has no inverse, so "prefix AND up to `r` minus prefix AND up to `l`" is meaningless. The way in is to exploit how few distinct AND values a fixed right endpoint can produce.

## The key observation

AND only clears bits. As a subarray ending at `i` grows to the left, its AND can only lose bits, so it changes at most once per bit. With values below $2^{30}$, at most 30 distinct AND values exist among all subarrays ending at one index - even though there can be $i + 1$ of them. Grouping them with counts keeps the state tiny.

## Approach

- `pre` maps each distinct AND value of subarrays ending at `i - 1` to the number of subarrays with that value.
- For the next element `x`, every subarray ending at `i` is either the one-element subarray `[i]` or an extension of a subarray ending at `i - 1`; extending ANDs `x` into the old value, so `cur[x & y]` accumulates `pre[y]`.
- Add the singleton with `cur[x] += 1`, add `cur[k]` to the answer, and replace `pre`.

```text
ans = 0
pre = empty map
for x in nums:
    cur = empty map
    for (y, v) in pre:
        cur[x & y] += v
    cur[x] += 1
    ans += cur[k]
    pre = cur
return ans
```

The invariant is that after processing `nums[i]`, `pre[v]` equals the number of subarrays ending at `i` whose AND is `v`. It holds vacuously before the first element. In the step, the subarrays ending at `i` split into the singleton and the extensions of subarrays ending at `i - 1`, which are disjoint, and the AND of an extension depends only on the old AND value `y` and `x` - so merging counts under `x & y` loses nothing. Adding `cur[k]` therefore counts exactly the subarrays ending at `i` with AND `k`, and summing over `i` counts each subarray once at its right end.

## Complexity

- **Time:** `O(n B)` with `B <= 30` - each step touches at most `B` distinct values, one per bit.
- **Space:** `O(B)` for the two maps.

## Edge cases

- `k` is not achievable: the answer stays 0.
- Any subarray containing a 0 has AND 0, so `k = 0` counts those.
- A single element equal to `k`: contributes 1.
- Duplicate values: they are separate subarrays, and the counts keep them separate.
- Large answers: up to $n(n+1)/2 \approx 5 \cdot 10^9$ subarrays, so accumulate in 64 bits.
