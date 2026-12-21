Ball `x` goes into box `digitSum(x)`; over the balls numbered `lowLimit` through `highLimit`, return the size of the largest box. There is no real search here - the trap is confusing the box number with the ball number and allocating space up to `highLimit`, or converting every number to a string. The largest digit sum for `x <= 10^5` is `9+9+9+9+9 = 45`, so a fixed array of 46 buckets (the reference uses 50) is all the state needed.

## Approach

Zero an array `cnt` of 50 counters. For each `x` from `lowLimit` to `highLimit`, compute its digit sum `y` arithmetically (`y += x % 10; x /= 10` until `x` is 0) and increment `cnt[y]`. Return the maximum counter - the C++ reference tracks it as it goes, while the Python reference takes the maximum at the end.

```text
cnt = array of 50 zeros
for x = lowLimit .. highLimit:
    y = 0
    while x > 0:
        y += x % 10
        x /= 10
    cnt[y] += 1
return max(cnt)
```

Each ball is counted exactly once, in the bucket equal to its digit sum, which is precisely the box it belongs to. The array therefore holds the population of every nonempty box, and its maximum is the requested answer. The bound of 45, attained by 99999, guarantees the array is large enough; 100000 has digit sum 1.

## Complexity

- **Time:** `O((highLimit - lowLimit + 1) * log10(highLimit))` - a constant number of digit operations per ball.
- **Space:** `O(1)` - 50 counters regardless of the input range.

## Edge cases

- `lowLimit == highLimit`: a single ball, answer 1.
- Ranges crossing a power of ten: the digit sum drops (`19 -> 1`, `20 -> 2`), so equal box numbers can come from non-contiguous balls.
- `highLimit = 100000`: digit sum 1.
- Numbers containing zeros: the zero digits contribute nothing.
- Box 0 is never used because every ball number is positive, so taking the maximum over the whole array is safe.
