Repeatedly replace an array of length `n` (a power of two) with a half-length array where even positions hold the minimum of the pair below and odd positions hold the maximum, until one number remains. With `n <= 1024` the intended solution is direct simulation; the naive trap is allocating a fresh array at every level and recursing on it, which is still fast enough here but obscures the simple index arithmetic - and any "shortcut" that tries to reason about which original element survives is easy to get wrong because the min/max alternation depends on the level's index parity, not the element's value.

## The key observation

At every level, output index `i` reads input indices `2i` and `2i + 1`. Since `2i >= i` for all `i >= 0`, a write to `nums[i]` never destroys a value that the current level has not read yet - the pairs are consumed left to right and the output slot always sits at or before the first unread input slot. So the whole process runs in place: after each sweep the first `n / 2` entries already form the next array.

## Approach

- Keep `n = nums.length`.
- While `n > 1`: halve it (`n >>= 1`) and for each `i` in `[0, n)`, take `a = nums[2i]`, `b = nums[2i + 1]`, and store `min(a, b)` at `nums[i]` when `i` is even, `max(a, b)` when `i` is odd.
- Return `nums[0]`.

```text
n = len(nums)
while n > 1:
    n = n >> 1
    for i = 0 to n - 1:
        a = nums[2 * i]
        b = nums[2 * i + 1]
        nums[i] = min(a, b) if i is even else max(a, b)
return nums[0]
```

The invariant is that after each sweep, `nums[0..n-1]` equals exactly the array the definition would produce at that level: index `i` is written only after reading `2i` and `2i + 1`, and `i <= 2i`, so no unread input is ever clobbered, and slot `i` receives the min for even `i` and the max for odd `i` as specified. Termination at `n = 1` leaves the final number in `nums[0]`.

## Complexity

- **Time:** `O(n)` - the sweeps total `n/2 + n/4 + ... < n` pair operations.
- **Space:** `O(1)` extra - the input array is reused in place.

## Edge cases

- `n = 1`: the loop never runs and `nums[0]` is returned.
- `n = 2`: one pair, `min` at index `0`, so the answer is `min(nums[0], nums[1])`.
- All values equal: every level keeps the same value.
- A maximum sitting at an odd output index: it is preserved by `max`, not `min`, which is why parity must follow the index.
- Values up to `10^9`: only comparisons, no overflow concerns.
