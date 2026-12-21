Each operation takes some current value into the score and shrinks it to `ceil(value / 3)`. With `k` operations and values up to $10^9$, the score fits comfortably in 64-bit but not always in 32-bit. A brute force over all choices is exponential - the real question is which value to take each time, and the reference answers it with a max-heap: always take the largest.

## Approach

Python only has a min-heap, so negate the values to turn it into a max-heap.

1. Build the heap from `-v` for every value.
2. Repeat `k` times: pop the largest `v`, add it to the score, push `-ceil(v / 3)`.
3. Return the accumulated score.

```text
h = [-v for v in nums]
heapify(h)
ans = 0
repeat k times:
    v = -heappop(h)
    ans += v
    heappush(h, -ceil(v / 3))
return ans
```

Why greedy is optimal: `ceil(x / 3)` is monotone non-decreasing in `x`, and the only thing an operation does is collect a value and replace it with a smaller one. Suppose an optimal strategy at some step takes `w` while the heap maximum is `v >= w`. Swapping the roles - take `v` now, and take whatever `w` became later instead - never lowers the total, because the entry left behind by `v` after division is at least as large as the entry left by `w`. Repeating the exchange turns any optimal strategy into the greedy one without decreasing its score. Equivalently, the greedy heap contents after each step majorize (sorted descending) those of any other strategy, which is preserved by the monotone division.

## Complexity

- **Time:** $O((n + k) \log n)$ - heapify is linear, and each of the `k` operations does one pop and one push.
- **Space:** $O(n)$ for the heap.

## Edge cases

- `k = 1`: returns the maximum element.
- Values of `1`: `ceil(1/3) = 1`, so a 1 stays a 1 forever; taking it is still correct when everything else has been reduced to 1.
- `k` much larger than `n`: the same element may be taken repeatedly as it shrinks - the heap handles that naturally.
- `ceil` on integers: use `(v + 2) // 3` in Python (or `(v + 2) / 3` truncation in C-like languages) to avoid floating-point rounding on values near $10^9$.
- Large `k` and large values: the score can exceed $2^{31}$, so accumulate it in 64-bit.
