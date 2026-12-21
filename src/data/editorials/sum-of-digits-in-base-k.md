Given `n` in base 10 and a base `k`, convert `n` to base `k` and add up the digits. `n` is at most 100 and `k` is between 2 and 10, so the converted number has at most seven binary digits - the problem is tiny, and the only question is doing the conversion cleanly.

The naive trap is to build the string representation (or an array of digits) and then parse it back just to sum. That allocates for no reason; the digits fall out of repeated division.

## Approach

Repeated division by `k` yields the digits from least significant to most significant: `n % k` is the current last digit, and `n // k` shifts the number right by one digit. Accumulate the remainders until the quotient is zero; the order does not matter for a sum.

```text
ans = 0
while n > 0:
    ans += n mod k
    n = n // k
return ans
```

Write $n = qk + r$ with $0 \le r < k$. Then $r$ is exactly the least significant base-$k$ digit of $n$, and $q$ is the number formed by the remaining digits. The loop invariant is: `ans` plus the digit sum of the current `n` equals the digit sum of the original number. Each iteration adds $r$ and replaces `n` by $q$, preserving the invariant; when `n` reaches 0 its digit sum is 0, leaving `ans` equal to the original digit sum. Because $n$ strictly decreases for $k \ge 2$, the loop terminates.

## Complexity

- **Time:** $O(\log_k n)$ - one iteration per base-$k$ digit; at most 7 iterations here.
- **Space:** $O(1)$ - one accumulator.

## Edge cases

- `k = 10`: returns the ordinary decimal digit sum.
- `n < k`: one digit, so the answer is `n` itself.
- `n = 1`: returns 1 for every `k`.
- Powers of `k`, e.g. `n = 100, k = 10`: digits `1 0 0`, sum 1.
- Base 2 with `n = 100`: `1100100`, sum 3.
- The loop must use the updated `n`, not the original, or it never terminates.
