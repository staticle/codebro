Given an array of positive integers, find the largest sum of a contiguous, strictly increasing subarray. With $n \le 100$ a quadratic enumeration passes, but the reference does it in one linear pass by maintaining the sum of the ascending run that ends at the current index.

## Approach

Keep `run`, the sum of the longest strictly increasing subarray ending at the current position, and `ans`, the best sum seen. For each index $i$:

1. If $i = 0$ or `nums[i] > nums[i-1]`, the run continues: `run += nums[i]`, then `ans = max(ans, run)`.
2. Otherwise the run breaks: `run = nums[i]` starts a fresh run.

```text
ans = 0, run = 0
for i, v in nums:
    if i == 0 or v > nums[i-1]:
        run += v
        ans = max(ans, run)
    else:
        run = v
return ans
```

The invariant is that `run` is the sum of the maximal strictly increasing suffix ending at $i$, and `ans` is at least `run`. Any increasing subarray ending at $i$ is a suffix of that maximal one, and all values are positive, so its sum is at most `run`; updating `ans` with `run` on every extension therefore covers every increasing subarray. The reset branch deliberately skips the `ans` update: at a break $v \le$ `nums[i-1]` $\le$ `run` before the reset $\le$ `ans`, so the new one-element run cannot beat the current answer, and any later extension of it updates `ans` anyway.

## Complexity

- **Time:** $O(n)$ - one pass.
- **Space:** $O(1)$.

## Edge cases

- Single element: returns it.
- Strictly decreasing or all equal: every run has length one, so the answer is the maximum element.
- Strictly increasing: one run, the answer is the total sum.
- A break followed by a long increasing run: the reset seeds the run with the first element, and the answer catches up once the run's sum exceeds it.
- The constraints exclude zeros and negatives, which is what the reset argument uses when it compares $v$ with the previous run.
