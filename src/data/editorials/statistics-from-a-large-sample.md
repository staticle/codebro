A sample of up to $10^9$ integers in $[0, 255]$ is given as `count[k]`, the number of occurrences of `k`. Return `[minimum, maximum, mean, median, mode]`, with the mode guaranteed unique. Materializing the sample is impossible, and a naive median would need it. The observation that makes it easy: the 256 buckets already hold the sorted multiset, so a prefix sum over the buckets answers "what is the $i$-th smallest element" in one pass, and every statistic is either a direct aggregate or such a rank query.

## Approach

1. One pass over the 256 buckets: track the first and last nonzero bucket for `minimum` and `maximum`, accumulate `sum += k * count[k]` and `total += count[k]`, and keep the bucket with the largest count as `mode`.
2. Define `find(i)` for a 1-based rank: scan the buckets, accumulating counts, and return the first `k` whose running total reaches `i`.
3. The median is `find(total // 2 + 1)` when `total` is odd, and `(find(total // 2) + find(total // 2 + 1)) / 2` when it is even.
4. Return `[minimum, maximum, sum / total, median, mode]`.

```text
find(i):
    t = 0
    for k in 0..255:
        t += count[k]
        if t >= i: return k

min = first k with count[k] > 0
max = last k with count[k] > 0
sum = 0; total = 0; mode = 0
for k in 0..255:
    sum += k * count[k]
    total += count[k]
    if count[k] > count[mode]: mode = k

if total is odd: median = find(total // 2 + 1)
else: median = (find(total // 2) + find(total // 2 + 1)) / 2
return [min, max, sum / total, median, mode]
```

`find(i)` returns the $i$-th smallest element: when the scan reaches bucket `k`, the running total is the number of sample elements at most `k`, and the first bucket where that count reaches `i` contains rank `i`. The median formulas are exactly the definitions for odd and even sizes, using 1-based ranks. `minimum` and `maximum` are the extreme occupied values, `sum / total` is the arithmetic mean, and the unique bucket with maximal count is the mode.

## Complexity

- **Time:** $O(256)$ for the aggregate pass and at most two $O(256)$ rank scans - constant with respect to the sample size.
- **Space:** $O(1)$ beyond the input array.

## Edge cases

- Every occurrence in one bucket: minimum = maximum = mean = median = mode.
- Even sample size: the median averages the two middle ranks and can be a half-integer such as 2.5.
- Odd sample size: the median is an actual sample value.
- Mode at bucket `0`: the initial `mode = 0` is correct because no later count strictly exceeds it.
- Large counts: the sum reaches about $2.55 \cdot 10^{11}$, so accumulate it in 64-bit (a Python int, or a JS number well under $2^{53}$).
- Buckets with zero count between occupied ones are skipped by `find`.
