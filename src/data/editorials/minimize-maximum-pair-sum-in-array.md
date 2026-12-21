Pair up an even-length array and minimize the largest pair sum. Any pairing is allowed, and with $n$ up to $10^5$ there are astronomically many - the naive trap is trying to balance pairs greedily by eye. The constraint that matters is the maximum: to push it down, the largest elements must be given the smallest possible partners.

## The key observation

Sort the array as $a_1 \le a_2 \le \dots \le a_n$. The optimal pairing is the extremes together: $a_i$ with $a_{n+1-i}$. The lower bound is forced: for any $k$, if every pair sum were below $a_k + a_{n+1-k}$, then each of the $k$ largest elements (all at least $a_{n+1-k}$) would need a partner below $a_k$, and there are only $k-1$ such elements - impossible for $k$ distinct pairs.

## Approach

Sort ascending, pair index $i$ with index $n-1-i$ for $i < n/2$, and return the maximum of those sums.

```text
sort nums ascending
ans = 0
for i in 0..n/2-1:
    ans = max(ans, nums[i] + nums[n - 1 - i])
return ans
```

The lower bound argument: fix $k$ and let $M$ be the maximum pair sum of an arbitrary pairing. Every one of the $k$ largest elements is at least $a_{n+1-k}$. If $a_k + a_{n+1-k} > M$, then a partner $y$ of any such element satisfies $y \le M - a_{n+1-k} < a_k$, so all $k$ of them would need partners among the $k-1$ smallest elements, which is impossible because partners are distinct. Hence $M \ge a_k + a_{n+1-k}$ for every $k$, and $M$ is at least the maximum of these sums. The extreme pairing attains exactly that maximum, so it is optimal.

## Complexity

- **Time:** $O(n \log n)$ - dominated by the sort; the pairing scan is linear.
- **Space:** $O(1)$ beyond the in-place sort.

## Edge cases

- `n = 2`: the single pair sum is returned.
- Duplicates: they pair with each other in the middle, and the argument is unchanged.
- All elements equal: every pairing has the same maximum.
- The maximum is always attained by some extreme pair, so scanning only the first half covers it.
- Values up to $10^5$ keep the sums well within 32-bit range.
