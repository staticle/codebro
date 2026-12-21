An integer is numerically balanced when every digit $d$ that appears in it appears exactly $d$ times: 1 once, 2 twice, 3 three times, and so on. Digit 0 can never appear, because it would need zero occurrences. Given $n \le 10^6$, return the smallest balanced number strictly greater than $n$. One tempting approach is to generate all balanced numbers from digit multisets and take the next one, but that means permutations, sorting and deduplication; the constraint makes a much simpler search practical.

## The key observation

Balanced numbers are sparse, but for $n \le 10^6$ the answer is at most 1224444, so at most a couple hundred thousand candidates are examined. Each candidate has at most seven digits, and validating it is a ten-counter scan. Plain enumeration of candidates is therefore cheap: increment $x$ until the digit-count test passes. The first success is automatically the smallest balanced number greater than $n$.

## Approach

For $x = n+1, n+2, \dots$, count the occurrences of each digit and accept $x$ when every digit $d$ has either zero occurrences or exactly $d$:

```text
for x = n + 1, n + 2, ...:
    cnt = [0] * 10
    for each digit d of x:
        cnt[d] += 1
    if for every d: cnt[d] == 0 or cnt[d] == d:
        return x
```

The acceptance test is exactly the definition: a digit that is absent has count 0 and imposes nothing, while a digit that is present must occur exactly its own number of times. The loop returns the first accepted value in increasing order, which is by definition the smallest balanced number strictly greater than $n$.

## Complexity

- **Time:** $O(g \cdot \log n)$ where $g$ is the gap to the next balanced number; with $n \le 10^6$, $g$ is small (at most about $2.2 \cdot 10^5$ to 1224444) and each check costs at most seven digit operations plus ten counter updates.
- **Space:** $O(1)$ - a ten-element counter array.

## Edge cases

- $n = 0$: returns 1, since 1 contains one 1.
- $n = 1$: returns 22 - 2 occurs twice.
- $n = 1000$: returns 1333 - digits 1 and 3 occur 1 and 3 times.
- $n = 3000$: returns 3133.
- $n = 10^6$: returns 1224444.
- Numbers containing 0, such as 10 or 1022, are rejected: 0 would have to occur zero times.
- A digit needing more copies than the number has digits, e.g. 9 in a short number, can never be accepted.
