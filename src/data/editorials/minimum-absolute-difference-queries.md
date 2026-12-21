`nums` has up to $10^5$ elements and each of up to $2 \cdot 10^4$ queries asks for the minimum absolute difference between two distinct values inside a subarray, or $-1$ when the subarray holds a single distinct value. Sorting every queried subarray costs $O(q n \log n)$, and even materialising a set per query is $O(\sum (r-l))$ - both far too slow. The escape hatch is buried in the constraints: values are between 1 and 100.

## The key observation

The answer depends only on which values occur in the range, not on how often. With a universe of 100 values, a prefix-count table answers "does value $v$ occur in $[l, r]$?" in $O(1)$, and a query becomes a scan over 100 sorted values - at most $2 \cdot 10^6$ steps for all queries.

## Approach

Build `pre` with $m+1$ rows of 101 counts: `pre[i][v]` is the number of occurrences of $v$ in `nums[0..i)`. For each query `[l, r]`, scan $v$ from 1 to 100, test `pre[r+1][v] - pre[l][v] > 0`, and when present update `best` with the gap to the previously present value and remember $v$. If no gap was found, the subarray has at most one distinct value and the answer is $-1$.

```text
pre[0][*] = 0
for i in 0..m-1:
    pre[i+1] = copy(pre[i])
    pre[i+1][nums[i]] += 1

ans = []
for [l, r] in queries:
    best = infinity
    last = -1
    for v in 1..100:
        if pre[r+1][v] - pre[l][v] > 0:
            if last != -1:
                best = min(best, v - last)
            last = v
    ans.append(best if best != infinity else -1)
```

The presence test is exact because the two prefix counts differ by the number of $v$'s in the range. The scan visits present values in ascending order, so it considers exactly the gaps between consecutive distinct values. The minimum over consecutive values equals the minimum over all pairs: for any pair $x < y$, the chain of present values between them has some adjacent gap no larger than $y - x$. When fewer than two values are present, `best` stays infinite and $-1$ is correct.

## Complexity

- **Time:** $O(100n + 100q)$ - the table build plus the per-query scan.
- **Space:** $O(100n)$ for the prefix counts.

## Edge cases

- Subarray with one distinct value, repeated many times: `-1`.
- Duplicates anywhere: presence ignores multiplicity, and a gap between distinct values is never 0.
- Values 1 and 100 both present: gap 99.
- A query covering the whole array.
- `l == r` is excluded by the constraints, but the code would return `-1`.
- A small gap found early does not end the scan: consecutive gaps are not monotone in ascending value order.
