Count the length-3 windows where the first and third elements sum to exactly half of the middle one. The array has at most 100 elements and values may be negative, so the only pitfalls come from dividing instead of multiplying: half of an odd middle is not an integer, integer division truncates, and negative middles round differently in different languages.

## Approach

Every length-3 subarray is identified by its middle index `i`, from 1 to `n-2`. Check `2 * (nums[i-1] + nums[i+1]) == nums[i]` with integer arithmetic and count the hits. Multiplying by two is exact for every sign and parity, while `nums[i] / 2` would both truncate and lose the odd case. Scanning the middle index also avoids building slices, which would allocate a new list for every window with no benefit.

```text
ans = 0
for i in 1..n-2:
    if (nums[i - 1] + nums[i + 1]) * 2 == nums[i]:
        ans += 1
return ans
```

Each window has exactly one middle index and is examined exactly once, and the equality is algebraically equivalent to `first + third == middle / 2` over the integers: doubling both sides is exact, whereas the division form is only meaningful when the middle is even. The counter therefore equals the number of qualifying windows.

## Complexity

- **Time:** `O(n)` - one pass over the possible middles.
- **Space:** `O(1)` - a single counter.

## Edge cases

- `n = 3`: exactly one window is checked.
- An odd middle: it can never qualify, since `first + third` would need to be fractional.
- Negative values, e.g. middle -2 with `first + third == -1`: qualifies, while truncating division could mislead for odd negative middles such as -3 with sum -1.
- All zeros: every window qualifies, because `0 + 0 == 0`.
- Middle 0 with nonzero neighbors: does not qualify.
