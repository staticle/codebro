A positive integer is fair when it has as many even digits as odd digits. Given `n`, return the smallest fair integer greater than or equal to `n`. The decisive constraint is the digit count: equal counts of even and odd digits force the total number of digits to be even, so every fair number has an even length. The naive trap is scanning upward from `n` and testing every candidate - correct, but it can walk through an entire odd-length range where no fair number exists.

## The key observation

A fair number must have an even number of digits $d$, because the odd digits and even digits are two equal groups. So if `n` has an odd digit count $k$, nothing with $k$ digits can qualify, and the answer is the smallest fair number with $k+1$ digits. That number is built directly: start with $10^k$ (a leading 1 followed by zeros), then place the remaining odd digits as far right as possible - $k \gg 1$ trailing ones. For $k = 3$ this gives $1001$.

If `n` has an even digit count, the answer may be `n` itself, and otherwise it is the next fair number in order, which the reference finds by trying `n+1`, `n+2`, and so on.

## Approach

The reference recounts the digits of `n`, tracking `a` (odd digits), `b` (even digits, including 0) and `k` (length). If `k` is odd, return $10^k$ plus the number made of $k \gg 1$ ones (zero when $k = 1$). If `a == b`, `n` is already fair and is returned. Otherwise recurse on `n + 1`.

```text
a = b = k = 0
t = n
while t > 0:
    if (t % 10) is odd: a += 1
    else: b += 1
    t = t // 10
    k += 1
if k is odd:
    return 10^k + integer formed by (k >> 1) ones
if a == b:
    return n
return closestFair(n + 1)
```

For odd `k` no fair number has `k` digits, so any fair number $\ge n$ has at least $k+1$ digits. Among $(k+1)$-digit numbers the leading digit is at least 1; taking exactly 1 and keeping every other digit 0 except the required odd digits at the least significant positions gives the minimum. The leading 1 plus $(k-1)/2$ trailing ones supplies $(k+1)/2$ odd digits, exactly that minimum.

For even `k`, a fair `n` is trivially the answer. Otherwise the recursion tests consecutive integers, so it cannot skip a fair number. It terminates because once the count crosses to $k+1$ digits (odd), the first branch returns a fair number with $k+2$ digits - and no fair number of $k+1$ digits was skipped, since none exist.

## Complexity

- **Time:** $O(d)$ per digit scan. Retries stop at the next fair number; fair numbers are dense (roughly a quarter of each even-length range), so this is a small constant number of scans for $d \le 10$.
- **Space:** $O(1)$ working memory, plus the retry call stack.

## Edge cases

- Single-digit `n`: odd length, returns 10.
- `n = 8` or `n = 9`: both return 10, since neither single digit is fair.
- `n = 98`: one odd and one even digit - returned unchanged.
- `n = 10^9`: ten digits, not fair; the search walks to `1000001111`.
- Zero counts as even: `10` is fair with one odd and one even digit.
- Crossing a length boundary: `99` recurses to `100` (three digits), and the odd branch returns `1001`.
