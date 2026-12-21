For a pair of lines `(i, j)` the water held is

```text
area(i, j) = min(height[i], height[j]) * (j - i)
```

The width is fixed by the choice of pair; the height is limited by the **shorter** line. With `n` up to `10^5`, checking every pair is `O(n^2)` and too slow. The structure to exploit is this: starting from the widest pair `(0, n-1)`, any move inward loses width. The only way a move can win is if it makes the height limit larger.

## The key observation

Suppose `height[left] <= height[right]`. For any `k` with `left < k <= right`:

```text
area(left, k) = min(height[left], height[k]) * (k - left)
             <= height[left] * (right - left)
              = area(left, right)
```

So no pair that uses the shorter line `left` can beat the current one: the best partner for it is the farthest one, which is `right`. The line `left` can be discarded. Symmetrically, discard `right` when it is the shorter one.

That is the whole greedy: keep two pointers at the ends, record the area, move the pointer at the **shorter** line inward, repeat until they meet. When heights are equal either move is safe.

![The container between lines 1 and 8: the shorter line caps the height at 7, and the width is 7, for 49 units](/editorials/container-with-most-water.svg)

## Approach

```text
left = 0
right = n - 1
best = 0
while left < right:
    best = max(best, min(height[left], height[right]) * (right - left))
    if height[left] <= height[right]:
        left += 1
    else:
        right -= 1
return best
```

Invariant: every discarded pair is no better than the best one seen. At each step, the shorter endpoint `x` is discarded after proving that all pairs `(x, k)` inside the current interval are dominated by `(x, other)`, which was just measured. The optimal pair is never discarded: at least one of its endpoints is not the shorter end until the pair itself is the current interval, at which point it is measured. Therefore the maximum over the measured pairs equals the global maximum.

## Complexity

- **Time:** `O(n)` - each step moves one pointer, and the pointers cross after at most `n - 1` steps.
- **Space:** `O(1)`.

## Edge cases

- Two lines: one measurement, answer `min(h[0], h[1])`.
- A zero-height line: it can only be the shorter one, so it is discarded immediately - correct, since any container using it has zero area.
- All equal heights: the width dominates, so the first measurement `(0, n-1)` is the answer; the pointers still walk inward harmlessly.
