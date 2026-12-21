Append $k$ distinct positive integers missing from `nums` so the appended sum is minimal, and return that sum. `k` reaches $10^8$ and values reach $10^9$, so enumerating candidates one by one can be far too slow and the sum exceeds 32 bits. The naive traps are a set plus a loop over $k$ candidates, forgetting duplicates in `nums`, and 32-bit overflow.

## The key observation

The optimal choice is simply the $k$ smallest positive integers not present in `nums` - any other choice could swap a larger value for a smaller one and lower the sum. After sorting with sentinels `0` and `2*10^9`, the missing numbers between consecutive values $a < b$ form the contiguous block $a+1, \dots, b-1$. Scanning gaps left to right consumes the smallest missing numbers in order, and each block's sum is an arithmetic series.

## Approach

Sort the augmented array. For each consecutive pair take $m = \max(0, \min(k, b-a-1))$ numbers - zero when the values are adjacent or equal, at most the gap size, at most the remaining $k$ - add the series sum $(a+1 + a+m) \cdot m / 2$, and subtract $m$ from $k$. Stop once $k$ is exhausted. The sentinel `0` covers the numbers before the smallest element, and `2*10^9` guarantees the final gap is larger than any $k$, so the loop always finishes.

```text
arr = sorted(nums + [0, 2 * 10^9])
ans = 0
for i in 0..len(arr)-2:
    if k == 0:
        break
    m = max(0, min(k, arr[i+1] - arr[i] - 1))
    ans += (arr[i] + 1 + arr[i] + m) * m // 2
    k -= m
return ans
```

Correctness: duplicates produce gaps of size at most zero, so repeated values are skipped automatically. The scan visits gaps in increasing order, so it always appends the smallest available missing numbers, which the exchange argument shows is optimal. The series formula sums exactly $a+1, \dots, a+m$. Since the final sentinel is far above every value and $k \le 10^8$, the remaining count is always absorbed by the last gap, and the loop returns with $k = 0$.

## Complexity

- **Time:** $O(n \log n)$ - dominated by sorting; the scan is linear.
- **Space:** $O(n)$ for the sorted copy.

## Edge cases

- `nums = [1,4,25,10,25]`, `k = 2`: after 1 come 2 and 3, sum 5.
- `nums = [5,6]`, `k = 6`: 1,2,3,4 then 7,8, sum 25.
- Duplicates, e.g. `[1,1,2]` with `k = 1`: the equal pair hides no numbers, answer 3.
- Consecutive values from 1: `[1,2,3]` with `k = 2`: answer 9 (4 + 5).
- Large `k` with a small `nums`: the sum approaches $5 \cdot 10^{15}$, which needs 64-bit arithmetic.
- Values at the upper bound $10^9$: the final sentinel still leaves a gap of about $10^9$, enough for any $k$.
