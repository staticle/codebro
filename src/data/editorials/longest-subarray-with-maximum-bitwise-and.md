Among all non-empty subarrays of `nums`, some achieve the maximum possible bitwise AND $k$; return the length of the longest subarray whose AND is exactly $k$. With $n$ up to $10^5$, enumerating subarrays is $O(n^2)$ and too slow. A tempting reflex is a sliding window, but the maximum value itself has a structure that collapses the search.

## The key observation

Bitwise AND can only clear bits: for any subarray $S$ and any element $x \in S$, $\mathrm{AND}(S) \le x$ as integers. Hence every subarray AND is at most the smallest element in it, and in particular at most $\max(nums)$. The one-element subarray $[\max(nums)]$ attains that value, so the maximum AND is exactly $k = \max(nums)$.

Now fix the value $k$. If a subarray contains any element $x < k$, its AND is at most $x < k$. So a subarray with AND $k$ must consist only of elements equal to $k$. Conversely every run of $k$'s has AND $k$. The answer is therefore just the length of the longest consecutive run of the maximum value.

## Approach

One pass: keep `mx = max(nums)`, the current run length `cnt`, and the best `ans`.

```text
mx = max(nums)
ans = cnt = 0
for x in nums:
    if x == mx:
        cnt += 1
        ans = max(ans, cnt)
    else:
        cnt = 0
return ans
```

The loop invariant is that `cnt` is the length of the run of `mx` ending at the current position (zero right after a different value), and `ans` is the longest run seen so far. By the observation, subarrays with AND $k$ are exactly subarrays contained in runs of $k$'s, and the longest such subarray is the longest run. The scan visits every run, so `ans` is the answer.

## Complexity

- **Time:** $O(n)$ - one pass over the array.
- **Space:** $O(1)$ - three scalars.

## Edge cases

- Single element: one run of length 1.
- All elements equal: the whole array, answer $n$.
- The maximum appears in several separated runs: only the longest counts.
- Maximum at the first or last position: run of length 1 unless a neighbor equals it.
- Values are positive per the constraints, but the argument works for any non-negative values.
