One move increments or decrements a single element by 1. Making every element equal to some target `t` costs exactly $\sum_i |a_i - t|$ moves, because each element must travel its own distance to `t`.

The naive trap is to target the mean. The mean minimizes the sum of *squared* distances, not absolute ones: for `[1, 2, 100]` the mean is about 34.3 with cost about 131, while targeting `2` costs `1 + 0 + 98 = 99`. Another trap is scanning candidate targets over the value range - values go up to `10^9`, and even scanning only the input values costs `O(n^2)`.

## The key observation

The cost `C(t) = sum |a_i - t|` is piecewise linear in `t`. Its slope changes by `+1` for each element below `t` and `-1` for each element above `t`, so moving `t` one unit right saves one move per element on the right and costs one per element on the left. The cost decreases while more than half the elements lie to the right, and stops decreasing once `t` reaches a median. For odd `n` the median is unique; for even `n` every `t` between the two middle values is optimal. Taking the upper median `nums[n // 2]` after sorting is therefore always an optimal target.

## Approach

The reference sorts and evaluates the cost at the upper median:

- Sort `nums`.
- Set `k = nums[n >> 1]` (the upper median).
- Sum `abs(v - k)` over all elements.

```text
sort nums
k = nums[floor(n / 2)]
total = 0
for v in nums:
    total += abs(v - k)
return total
```

By the slope argument, the cost is non-increasing until the median interval is reached and non-decreasing afterwards, so any median minimizes it; the upper median lies in that interval for both parities. Equivalently, pair the smallest element with the largest, the second smallest with the second largest, and so on: the total cost splits into the gaps of these pairs, and a target between a pair's endpoints achieves that pair's minimum gap. A median lies between the endpoints of every pair simultaneously, so summing distances to it attains the global minimum.

## Complexity

- **Time:** `O(n log n)` for the sort plus `O(n)` for the summation.
- **Space:** `O(1)` extra beyond the input (the sort may use `O(log n)` stack).

## Edge cases

- `n = 1`: the element already equals itself, cost `0`.
- All elements equal: cost `0` regardless of the chosen median.
- Two elements: any target between them gives cost equal to their gap.
- Negative elements: absolute differences handle them; no special case.
- Large values (`±10^9`): differences reach `2 * 10^9`, and the total is the answer, which the problem guarantees fits a 32-bit integer; accumulate in a wide type to be safe.
