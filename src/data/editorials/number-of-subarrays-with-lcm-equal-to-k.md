Count contiguous subarrays of `nums` whose least common multiple is exactly `k`. With `n <= 1000` and values up to `1000` there are about half a million subarrays, and recomputing each LCM from scratch adds another factor of `n`. The trap is that cubic enumeration, or assuming the running LCM can equal `k` only once per left endpoint - it can equal `k` at several right endpoints, and later overshoot.

## The key observation

The LCM is monotone non-decreasing as a subarray grows, and it is always a multiple of every element in it. If an element `b` does not divide `k`, no subarray containing `b` can have LCM `k`, because that LCM would be a multiple of `b` and could not divide `k`. So for a fixed left endpoint the scan can stop at the first such element. A second invariant: while every element divides `k`, the running LCM also divides `k` - the start value `1` divides `k`, and `lcm(a, b)` divides `k` whenever `a | k` and `b | k` - so the running value stays at most `k` and cannot overflow.

## Approach

- For each left endpoint `i`, set the running LCM `a = 1`.
- Extend `j` from `i` to the right: if `k % nums[j] != 0`, break; otherwise update `a = lcm(a, nums[j])` and count the subarray if `a == k`.
- Sum the counts over all left endpoints.

```text
ans = 0
for i in 0..n-1:
    a = 1
    for j in i..n-1:
        if k % nums[j] != 0: break
        a = lcm(a, nums[j])
        if a == k: ans += 1
return ans
```

Every subarray has exactly one left endpoint, so it is examined exactly once, during the iteration `i = left`. Within that iteration, `a` is the LCM of `nums[i..j]` for every `j` reached before a break, by induction on `j`. The break is safe: the offending `nums[j]` does not divide `k`, and every longer subarray still contains it, so its LCM is a multiple of a non-divisor of `k` and can never equal `k`. Therefore exactly the subarrays with LCM `k` are counted, each once.

## Complexity

- **Time:** `O(n^2 log V)` worst case - the double loop with one `gcd` per extension; the break usually reduces this to the stretch of elements dividing `k`.
- **Space:** `O(1)` extra beyond the input.

## Edge cases

- An element that does not divide `k` stops the inner loop immediately.
- `k = 1`: only subarrays made entirely of `1`s count.
- Elements dividing `k` individually but whose LCM overshoots `k` are still scanned; the equality check simply fails.
- Duplicate values at different positions form different subarrays and are each counted.
- `nums` of length one: the answer is `1` iff `nums[0] == k`.
- `lcm` should be computed as `a / gcd(a, b) * b` to stay within integer range.
