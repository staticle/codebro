A mountain triplet needs `i < j < k` with `nums[i] < nums[j]` and `nums[k] < nums[j]`, and we want the minimum sum. With `n <= 50` a cubic enumeration is only about 20k checks and would pass, but the reference solves it in `O(n)` by fixing the peak and precomputing suffix minima. The trap is a greedy that picks a nearby small neighbor: the best left and right values may be far away.

## The key observation

Fix the peak `j`. The best left partner is the smallest value among indices `< j` that is below `nums[j]`, and the best right partner is the smallest value among indices `> j` below `nums[j]`. The minimum of a range either is below the peak - and then it is the best partner - or is not, and then no element of that range is. So a suffix-minimum array plus a running prefix minimum answers each peak in `O(1)`.

## Approach

- Build `right[i] = min(nums[i .. n-1])` with `right[n] = infinity`.
- Sweep left to right with `left = infinity`:
  - if `left < nums[i]` and `right[i+1] < nums[i]`, a mountain peaks at `i`: `ans = min(ans, left + nums[i] + right[i+1])`;
  - then `left = min(left, nums[i])`.
- Return `ans`, or `-1` if it stayed infinite.

```text
right = [infinity] * (n + 1)
for i in n-1 .. 0:
    right[i] = min(right[i+1], nums[i])

ans = infinity
left = infinity
for i, x in enumerate(nums):
    if left < x and right[i+1] < x:
        ans = min(ans, left + x + right[i+1])
    left = min(left, x)
return -1 if ans == infinity else ans
```

At iteration `i`, `left` is the minimum of `nums[0 .. i-1]` and `right[i+1]` is the minimum of `nums[i+1 .. n-1]`, so the two strict inequalities exactly certify a mountain peak at `i`, and the two minima are the smallest possible partners - any other valid triplet with peak `i` has a weakly larger sum. Enumerating every `i` as a candidate peak therefore finds the global minimum. Peaks at the ends cannot qualify because one side is `infinity`.

## Complexity

- **Time:** `O(n)` - one suffix pass and one prefix sweep.
- **Space:** `O(n)` for the suffix minima.

## Edge cases

- No mountain (monotone or valley-shaped arrays): returns `-1`, e.g. `[6,5,4,3,4,5]`.
- Strict inequalities: equal values do not form a mountain (`[1,1,1]` gives `-1`).
- `n = 3`: exactly one possible peak, index 1.
- The peak at index 0 or `n-1` is impossible, guarded by the `infinity` sentinels.
- Multiple mountains: the minimum sum is kept, not the shortest triple.
- Values are positive, so `infinity` can never collide with a real sum.
