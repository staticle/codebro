For each number in `nums`, if it has exactly four divisors, add all of its divisors to the total. Return the total, or `0` if no number qualifies.

The naive trap is testing every candidate from 2 to `x` for each number - $10^4$ numbers up to $10^5$ is $10^9$ checks. Divisor pairs are symmetric, so scanning only up to $\sqrt{x}$ finds all of them.

## Approach

For each `x`, seed `cnt = 2` (divisors 1 and `x`) and `sum = x + 1`, then scan `i` from 2 while `i <= x / i` (that is, $i \le \sqrt{x}$):

- if `i` divides `x`, it is a divisor: add it and increment `cnt`;
- if `i * i != x`, the partner `x / i` is a different divisor: add it and increment `cnt` too;
- if `i * i == x`, the partner is `i` itself and is counted once.

After the scan, add `sum` to the answer only when `cnt == 4`.

```text
ans = 0
for x in nums:
    cnt = 2
    sum = x + 1
    i = 2
    while i <= x / i:
        if x % i == 0:
            cnt += 1
            sum += i
            if i * i != x:
                cnt += 1
                sum += x / i
        i += 1
    if cnt == 4:
        ans += sum
return ans
```

Every divisor $d$ of `x` with $d < \sqrt{x}$ is found exactly once as the smaller member of the pair $(d, x/d)$, and the loop visits every possible smaller member; the seed covers the pair $(1, x)$ and the square case counts $\sqrt{x}$ once. So `cnt` and `sum` are precisely the number and sum of divisors of `x`, and the filter `cnt == 4` adds exactly the qualifying numbers. Duplicates in `nums` are processed independently, as required.

## Complexity

- **Time:** $O(|nums| \cdot \sqrt{\max nums})$ - the scan is $O(\sqrt{x})$ per number, at most about $3 \cdot 10^7$ iterations overall.
- **Space:** $O(1)$ beyond the input.

## Edge cases

- `x = 1`: the seed gives `cnt = 2`, so it never qualifies.
- Perfect squares: 4 has three divisors and 16 has five - the `i * i != x` guard is what keeps the count right.
- A product of two distinct primes, like 21: divisors 1, 3, 7, 21, sum 32.
- A prime cube, like 8: divisors 1, 2, 4, 8 - four divisors, sum 15.
- Large primes: `cnt` stays 2 and they are skipped.
- No qualifying number: returns 0.
