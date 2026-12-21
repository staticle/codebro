Given `nums`, return the largest difference between consecutive elements once the array is sorted, or `0` when it has fewer than two elements. The size limits are the point: up to `10^5` values as large as `10^9`, with a required linear-time, linear-space algorithm. Sorting is `O(n log n)` and comparing all pairs is `O(n^2)`, so neither qualifies. The useful structure is that the answer is at least as large as the average gap, which lets us bucket the values and only look between buckets.

## The key observation

Sorted, the `n` values are joined by `n - 1` gaps whose sum is `mx - mi`. The largest of them is therefore at least the average:

```text
max_gap >= (mx - mi) / (n - 1)
```

Choose a bucket width `w = max(1, floor((mx - mi) / (n - 1)))`. Any two values in the same bucket differ by at most `w - 1`, while `max_gap >= w`. So the maximum gap can never be inside a bucket - it is always between the maximum of one non-empty bucket and the minimum of the next non-empty one. We only need each bucket's min and max.

## Approach

1. Handle `n < 2` immediately.
2. Find `mi` and `mx`.
3. Compute `w` and the bucket count `(mx - mi) // w + 1`.
4. Place every value in bucket `(v - mi) // w`, updating that bucket's min and max.
5. Scan buckets left to right. For each non-empty bucket, the candidate gap is `bucket_min - previous_bucket_max`; then carry its max forward.

```text
if n < 2: return 0
mi, mx = min(nums), max(nums)
w = max(1, (mx - mi) // (n - 1))
count = (mx - mi) // w + 1
mins = [inf] * count
maxs = [-inf] * count
for v in nums:
    i = (v - mi) // w
    mins[i] = min(mins[i], v)
    maxs[i] = max(maxs[i], v)

ans = 0
prev = inf
for i in 0 .. count-1:
    if mins[i] > maxs[i]: continue    # empty bucket
    ans = max(ans, mins[i] - prev)
    prev = maxs[i]
return ans
```

The first non-empty bucket computes `mins[i] - inf`, a negative number that `max` discards, so no special case is needed.

Because the bucket index `(v - mi) // w` is monotone in `v`, the sorted array is the concatenation of the buckets in order. Two consecutive sorted values either share a bucket - differing by at most `w - 1` - or are the max of one non-empty bucket and the min of the next. Since the maximum gap is at least `w`, no within-bucket difference can be maximal, so the answer must be a between-bucket pair, and the scan checks every adjacent non-empty pair exactly once. Hence `ans` is the maximum gap.

## Complexity

- **Time:** `O(n)` - one pass to bucket, one to scan; the bucket count is `O(n)`.
- **Space:** `O(n)` - the two bucket arrays.

## Edge cases

- `n = 1` (or `0`): returns `0` before any bucket math.
- All values equal: `mx = mi`, one bucket, answer `0`.
- Duplicates: they collapse into one bucket and cannot create a false gap.
- Two values: one bucket or two, answer `mx - mi`.
