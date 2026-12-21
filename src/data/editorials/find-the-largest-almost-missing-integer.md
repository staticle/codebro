An integer is almost missing if it appears in exactly one subarray of size `k`. Return the largest such integer, or -1. With $n \le 50$ and values at most 50, a brute force over every window and every value is possible, but it hides the structure - and the tempting shortcut of counting windows per value forgets that a value appearing at both ends belongs to several windows.

## The key observation

The size-`k` windows containing a position `i` are the starts from `max(0, i - k + 1)` to `min(i, n - k)`, a contiguous range. For an interior position that range has at least two windows whenever `1 < k < n`, while an endpoint belongs to exactly one window. So in the general case only the two endpoint values can be almost missing, and only if they occur nowhere else.

## Approach

- `k == 1`: each window is a single element, so a value is almost missing iff it occurs once overall - count frequencies and return the largest with count 1, or -1.
- `k == n`: there is exactly one window, the whole array, so every value qualifies and the answer is `max(nums)`.
- Otherwise: a helper `f(p)` returns `nums[p]` if no other index holds that value, else -1. Return `max(f(0), f(n - 1))`.

```text
f(p):
    for i in 0 .. n - 1:
        if i != p and nums[i] == nums[p]:
            return -1
    return nums[p]

if k == 1:
    count = frequencies of nums
    return max(x with count[x] == 1) or -1
if k == n:
    return max(nums)
return max(f(0), f(n - 1))
```

The two special cases are exact by definition: with `k = 1` a value's window count equals its frequency, and with `k = n` there is only one window. For `1 < k < n`, any value at an interior index is in at least two windows, and a value at an endpoint that also occurs elsewhere is in at least two as well, so only endpoint values unique in the array qualify - exactly what `f` accepts. Taking the maximum of the two endpoint candidates therefore yields the largest almost missing integer, or -1 when neither qualifies.

## Complexity

- **Time:** $O(n)$ - the `k == 1` branch counts frequencies in one pass and `f` scans the array at most twice.
- **Space:** $O(1)$ with a fixed array of 51 counters (or $O(n)$ with a hash map).

## Edge cases

- `k == 1` with duplicates, e.g. `[0, 0]`: no value has frequency 1, answer -1.
- `k == n`: duplicates are irrelevant - each distinct value still belongs to the single window.
- Both endpoints holding the same value: each `f` sees the other, so both return -1.
- An endpoint value repeated in the middle: `f` rejects it.
- All values duplicated with `1 < k < n`: the answer is -1.
