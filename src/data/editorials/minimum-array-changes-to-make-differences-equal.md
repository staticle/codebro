`nums` has even length `n` up to 10^5, and every value lies in `[0, k]` with `k <= 10^5`. A change replaces one element with any value in `[0, k]`. The goal is a single integer `X` with `abs(a[i] - a[n - 1 - i]) = X` for every mirrored pair. The trap is trying every `X` and recounting from scratch: `n` and `k` are both 10^5, which is 10^10 pair checks.

## The key observation

The pairs are independent, so only the cost of one pair for a given `X` matters. Sort a pair as `x <= y` and let `d = y - x`:

- `X = d`: zero changes.
- One change suffices when `X <= max(k - x, y)`: keep `x` and move `y` to `x + X` (legal while `x + X <= k`), or keep `y` and move `x` to `y - X` (legal while `y - X >= 0`). These two options cover every way to change one element.
- Otherwise both elements must change: 2.

So with `M = max(k - x, y)`, the cost is `1 - [X == d] + [X > M]`, and `M >= d` always because `y >= d`.

## Approach

Each pair contributes a step function with a few breakpoints, so instead of evaluating every `X` we accumulate the steps in a difference array of size `k + 2` and take prefix sums:

- `+1` from `X = 0` on (the base cost 1),
- `-1` at `X = d` (cost drops to 0),
- `+1` at `X = d + 1` (back to 1),
- `+1` at `X = M + 1` (cost rises to 2).

```text
diff = array of zeros of size k + 2
for each mirrored pair:
    x = min(nums[i], nums[n - 1 - i])
    y = max(nums[i], nums[n - 1 - i])
    diff[0] += 1
    diff[y - x] -= 1
    diff[y - x + 1] += 1
    diff[max(y, k - x) + 1] -= 1
    diff[max(y, k - x) + 1] += 2
ans = infinity
cur = 0
for X from 0 to k:
    cur += diff[X]
    ans = min(ans, cur)
return ans
```

The difference array encodes exactly the jumps of `cost(X)`: the prefix sum after index `X` equals `sum over pairs of cost(X)`. Since `M >= d`, the three regions (`X < d`, `X = d`, `d < X <= M`, `X > M`) never overlap incorrectly, and each pair's function is reproduced exactly. The minimum of the summed function over the valid range `0..k` is therefore the minimum number of changes over all possible common differences.

## Complexity

- **Time:** `O(n + k)` - one pass over the pairs and one over the difference array.
- **Space:** `O(k)` for the difference array.

## Edge cases

- All pairs already equal (`d = 0` for each): choosing `X = 0` costs nothing.
- `k = 0`: every element is 0, answer 0.
- `x = y` pairs: `d = 0`, cost 0 at `X = 0`.
- `M + 1` can be `k + 1`, which is why the array has size `k + 2`; index `k + 1` is never scanned as a candidate.
- `X` must be at most `k`, so differences larger than `k` are unattainable and the scan stops at `k`.
