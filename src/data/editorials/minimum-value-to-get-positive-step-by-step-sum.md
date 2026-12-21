Pick the smallest positive `startValue` so that every running sum of `startValue` plus a prefix of `nums` is at least 1. The array has at most 100 elements with values in $[-100, 100]$.

The naive approach tries `startValue = 1, 2, 3, ...` and simulates each candidate. It is correct but wasteful, and it hides two traps: checking only the final total instead of every prefix (a dip in the middle matters even if the total is positive), and forgetting that the answer must be at least 1 (if all prefixes are non-negative, the formula $1 - \min$ suggests a non-positive start).

## Approach

One pass computes each prefix sum $s$ and the minimum prefix $t$:

```text
s = 0
t = +infinity
for x in nums:
    s += x
    t = min(t, s)
return max(1, 1 - t)
```

The step-by-step sum after $i$ elements is $v + s_i$ for a start value $v$. It is never below 1 exactly when $v + t \ge 1$, because $t$ is the smallest prefix sum: if the minimum satisfies the bound, so does every prefix. That inequality is $v \ge 1 - t$, and $v$ must also be positive, so the smallest integer choice is $\max(1, 1 - t)$.

For `[-3,2,-3,4,2]` the prefixes are $-3, -1, -4, 0, 2$, so $t = -4$ and the answer is 5. For `[1,2]` the minimum prefix is 1, $1 - t = 0$, and the positivity floor returns 1.

## Complexity

- Time: $O(n)$ - one pass.
- Space: $O(1)$ - two integers.

## Edge cases

- All elements positive - answer 1; the step sum never dips.
- A single negative element, `[-5]` - answer 6.
- Zeros in the array - they cannot lower the minimum but count as steps.
- `[1,-2,-3]` - minimum prefix $-4$, answer 5.
- The minimum prefix is 0 - answer 1, not 0.
