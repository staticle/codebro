Split all students into ordered, non-empty groups so that both the group sizes and the group grade sums strictly increase, and maximize the number of groups. The grades look like the interesting input, but the count is determined entirely by `n = grades.length`. The naive traps are a DP over sorted grades or a greedy that builds groups while checking sums: both are unnecessary, and simulations miss that only the sizes matter.

## The key observation

`m` groups with strictly increasing sizes need at least `1 + 2 + ... + m = m(m+1)/2` students - a hard lower bound on `n`. It is also sufficient: sort the grades ascending and give group `i` (smallest first) the next `i` students. Sizes increase by construction, and every grade in group `i+1` is at least every grade in group `i`, with one more student, all grades positive - so the sum strictly increases too. Leftover students can be appended to the last group without breaking either property. So the answer is the largest `m` with `m(m+1)/2 <= n`, i.e. `m^2 + m <= 2n`.

## Approach

Binary search on `m` in `[0, n]` for the largest `m` satisfying `m*m + m <= 2n`:

- `l = 0`, `r = n`;
- while `l < r`: `mid = (l + r + 1) / 2` (upper midpoint); if `mid*mid + mid > 2n` then `r = mid - 1`, else `l = mid`;
- return `l`.

The Python reference expresses the same predicate as `bisect_right(range(n+1), 2n, key=lambda m: m*m + m) - 1`.

```text
l = 0, r = n
while l < r:
    mid = (l + r + 1) / 2
    if mid*mid + mid > 2*n:
        r = mid - 1
    else:
        l = mid
return l
```

The predicate `m*m + m <= 2n` is monotone - if `m` groups fit, every smaller count fits - so the search converges to the largest satisfying `m`. The upper midpoint is what lets `l` advance past `mid` without an infinite loop when `l + 1 == r`.

## Complexity

- **Time:** `O(log n)` - about 17 iterations at `n = 10^5`.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: `1` group.
- `n = 2`: `1` - two groups would need sizes 1 and 2, three students.
- `n = 3`: `2` - sizes 1 and 2.
- Equal grades, `[8, 8]`: still `1`; the size condition alone limits it.
- `n = 10^5`: `446` groups (`446 * 447 / 2 = 99681`, while `447 * 448 / 2 = 100128`).
- `mid * mid` reaches `10^10`, so the comparison must be 64-bit - the Java and C++ references use `long`/`1LL`.
