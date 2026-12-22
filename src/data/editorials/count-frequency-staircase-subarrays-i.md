Count subarrays whose distinct values, taken in order of first appearance, occur exactly 1, 2, ..., k times. With `n <= 1500`, an `O(n^2)` enumeration with incremental bookkeeping fits, while recomputing frequencies per subarray is `O(n^3)` and sorting frequencies is wrong: the order of first appearance - not the multiset of counts - decides the quotas.

## The key observation

Fix the left end `i` and grow `j`. When a value appears for the first time at position `j`, its quota is its 1-based rank among first appearances. A subarray is a staircase exactly when every distinct value's count equals its quota. Track `ok`, the number of values meeting their quota; the test becomes `ok == number of distinct values`. Once any value exceeds its quota, no extension can repair it - quotas never shrink and counts never decrease - so stop extending.

## Approach

- For each start `i`, keep `orders` (value to quota), `cnt` (value to occurrences) and `ok = 0`.
- Extend `j` from `i` upward:
  - If `nums[j]` is new, assign quota `len(orders) + 1`.
  - Increment its count; if the count exceeds the quota, break.
  - If the count now equals the quota, increment `ok`.
  - If `ok` equals the number of distinct values, count this subarray.
- Return the total.

```text
ans = 0
for i in 0..n-1:
    orders = {}; cnt = {}; ok = 0
    for j in i..n-1:
        x = nums[j]
        if x not in orders: orders[x] = |orders| + 1
        cnt[x] += 1
        if cnt[x] > orders[x]: break
        if cnt[x] == orders[x]: ok += 1
        if ok == |cnt|: ans += 1
return ans
```

The invariant after processing `j` is that `orders` maps each distinct value of `nums[i..j]` to its first-appearance rank, `cnt` holds its occurrences, and `ok` counts values with `cnt == orders`. A staircase needs every one of the `k` distinct values to satisfy `cnt == orders`, which is exactly `ok == |cnt|`, so each valid `(i, j)` is counted once. The break is sound because a value above quota can only stay above it as the subarray grows. Each subarray is examined at its unique `(i, j)`.

## Complexity

- **Time:** `O(n^2)` worst case - each start extends at most `n` positions, the break only shortens.
- **Space:** `O(n)` for the two maps when all values differ.

## Edge cases

- Length-1 subarrays: one distinct value with count 1, always a staircase.
- `[5, 8, 8, 2, 2, 2]`: the whole array is one staircase (1, 2, 3 occurrences in first-appearance order).
- A repeated value exceeding its quota stops the scan even if later values could form a fresh staircase; those are counted from their own starts.
- Values are arbitrary integers up to `10^5`; maps key on the value itself.
- All equal elements: only the first element alone is a staircase, since the second occurrence exceeds quota 1.
