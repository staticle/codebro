You start with the array `[1]` and may either raise one element by one or append a copy of an element. The goal is a sum of at least `k`, using as few operations as possible, with `k` up to `10^5`. The naive trap is simulating operation sequences: the order of increments and copies matters, the state space explodes, and yet the optimum collapses to a single element and a product.

## The key observation

An increment applied to an element that is copied `c` times later contributes `1 + c` to the final sum, once per descendant. With `b` duplications in total no element has more than `b + 1` descendants, so `a` increments add at most `a(b+1)` on top of the `b + 1` base units: the final sum is at most `(a+1)(b+1)`. Incrementing one element `a` times and then copying it `b` times attains exactly that bound, so for a fixed operation budget the best plan is all increments first, concentrated on one element.

## Approach

For a fixed number `a` of increments the element has value `x = a + 1`, and the smallest number of copies that reaches `k` is `b = ceil(k / x) - 1`, the smallest `b` with `x(b+1) >= k`. The reference tries every `a` from `0` to `k-1` and keeps the best `a + b`, starting from `ans = k` as a loose upper bound. Ceiling division is written `(k + x - 1) // x` to stay in integers. Values of `a` beyond `k-1` are never useful: `a >= k` already costs at least `k` operations, more than the `a = 0` plan's `k - 1` (zero when `k = 1`).

```text
ans = k
for a = 0 to k - 1:
    x = a + 1                  # value after a increments
    b = ceil(k / x) - 1        # copies needed so x * (b + 1) >= k
    ans = min(ans, a + b)
return ans
```

Take any strategy using `a` increments and `b` duplications. The final array has `b + 1` elements, each starting from the base unit, and each increment reaches at most all `b + 1` of them, so its sum is at most `(a+1)(b+1)`. Reaching `k` therefore requires `(a+1)(b+1) >= k`, i.e. `b >= ceil(k/(a+1)) - 1`, making `a + ceil(k/(a+1)) - 1` a lower bound for strategies with `a` increments. The plan that increments one element `a` times and copies it `b` times realizes that bound exactly, so minimizing over `a` gives the optimum. The baseline `ans = k` can never be smaller than the true optimum, so it cannot hide it.

## Complexity

- **Time:** `O(k)` - one constant-time candidate per value of `a`, and `k <= 10^5`.
- **Space:** `O(1)`.

## Edge cases

- `k = 1`: the answer is `0` (`a = 0`, `b = 0`, no operations).
- `a = 0`: no increments, just copy `1` exactly `k - 1` times.
- `k` a perfect square: `x = sqrt(k)` gives `b = sqrt(k) - 1`, total `2(sqrt(k) - 1)`.
- Integer ceiling division avoids floating-point rounding on large `k`.
- Incrementing after copying is never better: it raises only one copy instead of all future ones.
