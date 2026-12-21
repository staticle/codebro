Given up to $4 \cdot 10^4$ positive integers, choose a subset whose sum is as large as possible while divisible by 3. The empty subset is allowed, so 0 is always attainable. The naive traps are enumerating subsets (exponential), or greedily sorting and trimming remainders without considering that either one number with remainder 1 or two numbers with remainder 2 may need to be dropped - the cheaper loss depends on the actual values, not the count. A remainder-indexed dynamic program handles all cases uniformly.

## Approach

Track the best attainable sum for each remainder modulo 3:

1. Initialize `f[0] = 0` and `f[1] = f[2] = -infinity`, meaning the empty subset has remainder 0 and other remainders are unreachable.
2. For each number `x`, compute new values: either skip `x`, keeping `f[j]`, or take `x`, which requires the previous sum to have remainder `(j - x) mod 3` so that the new sum has remainder `j`.
3. After all numbers, `f[0]` is the answer.

```text
f = [-inf, -inf, -inf]
f[0] = 0
for x in nums:
    g = copy of f
    for j in 0..2:
        g[j] = max(f[j], f[(j - x) mod 3] + x)
    f = g
return f[0]
```

The invariant is that after processing the first `i` numbers, `f[j]` is the maximum sum of a subset of those numbers whose sum is congruent to `j` modulo 3, or $-\infty$ if no such subset exists. Initially this holds for the empty subset. For the next number `x`, any subset either excludes `x` - covered by `f[j]` - or includes it, in which case removing `x` leaves a subset with remainder $(j - x) \bmod 3$ and sum at most `f[(j - x) mod 3]`; the transition takes the best of both. Taking a subset with $-\infty$ stays impossible, since the sentinel plus `x` remains far below any real sum. At the end `f[0]` is the largest subset sum divisible by 3. The reference stores a full table `f[i][j]` but reads only the previous row.

## Complexity

- **Time:** $O(n)$ - each number is processed with three constant-time transitions.
- **Space:** $O(1)$ auxiliary with a rolling array of three values; the reference's table is $O(3n)$ and could be reduced.

## Edge cases

- One number not divisible by 3: the only divisible subset is empty, answer 0.
- All numbers multiples of 3: the whole array is taken.
- Total sum with remainder 1: the DP drops either the smallest remainder-1 number or the two smallest remainder-2 numbers, whichever loses less.
- Total sum with remainder 2: symmetric.
- Duplicates: each copy is a separate item and can be taken independently.
- The maximum sum $4 \cdot 10^8$ fits in a 32-bit signed integer, so the C++ `int` sentinel arithmetic is safe.
