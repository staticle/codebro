You are given `nums` sorted ascending and coefficients `a`, `b`, `c`, and must return the values of $f(x) = ax^2 + bx + c$ applied to every element, sorted. With `n <= 200` the sort-the-result version is trivially fast, so the constraint that matters is the follow-up asking for $O(n)$: the input order is the only structure available, and a parabola respects it. The naive trap is to transform and sort, throwing away the fact that the transformed sequence is unimodal, or to assume the output order follows the input order.

## The key observation

The axis of the parabola is at $-b/(2a)$. Over any interval, a convex function ($a > 0$) attains its maximum at an endpoint, and a concave function ($a < 0$) attains its minimum at an endpoint. Since `nums` is sorted, the remaining elements always form an interval, so the next extreme value is always at one of its two ends. That means the result can be produced directly by popping ends, in reverse for $a > 0$ and forward otherwise.

## Approach

Keep two pointers `i = 0`, `j = n - 1` and an output array of length `n`. At each of `n` steps compute `y1 = f(nums[i])` and `y2 = f(nums[j])`:

- If `a > 0`, the largest remaining value is `max(y1, y2)`: write it at the next free slot from the right (`n - 1 - k`) and advance the pointer it came from.
- Otherwise the smallest remaining value is `min(y1, y2)`: write it at the next free slot from the left (`k`) and advance that pointer.

When `a == 0` the function is linear: increasing for `b > 0`, decreasing for `b < 0`, constant for `b == 0`. The min-of-the-ends rule handles all three, filling the output left to right. Ties are broken toward the right end when `a > 0` and toward the left otherwise; equal values make either choice valid.

```text
f(x) = a*x*x + b*x + c
i = 0
j = n - 1
ans = array of n
for k from 0 to n - 1:
    y1 = f(nums[i])
    y2 = f(nums[j])
    if a > 0:
        if y1 > y2: ans[n - 1 - k] = y1; i += 1
        else:       ans[n - 1 - k] = y2; j -= 1
    else:
        if y1 > y2: ans[k] = y2; j -= 1
        else:       ans[k] = y1; i += 1
return ans
```

The invariant before step `k` is that `nums[i..j]` is the untouched subarray and the `k` extreme values already placed are the `k` smallest (when filling from the left) or largest (from the right) transformed values of the whole input, in order. For `a > 0` the maximum on the interval is at an endpoint, so removing that endpoint restores the invariant; for `a <= 0` the same holds for the minimum. After `n` steps both fills meet and every value is placed in sorted order.

## Complexity

- **Time:** `O(n)` - one constant-work iteration per element and no sort.
- **Space:** `O(n)` for the output, `O(1)` auxiliary.

## Edge cases

- A single element: the loop runs once and copies `f(nums[0])`.
- `a == 0`: handled as a monotone or constant linear function.
- All `nums` on one side of the vertex: the transformed array is already monotone and the rule simply pops one end.
- Equal transformed values at both ends: the tie is arbitrary and the output stays sorted.
- Negative coefficients and values: only comparisons of computed values are used, so signs need no special handling.
