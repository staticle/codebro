Return the smallest positive multiple of $k$ that does not appear in the array. Both bounds are small ($n \le 100$, values and $k$ up to $100$), so there is no heavy machinery needed — the traps are checking membership linearly for each candidate multiple, and guessing a scan bound for how far the missing multiple can be.

## Approach

Put the array into a set for $O(1)$ membership, then walk the multiples $k, 2k, 3k, \dots$ in increasing order and return the first one absent from the set.

```text
present = set of nums
m = 1
loop:
    x = k * m
    if x not in present:
        return x
    m += 1
```

Correctness: the loop enumerates the positive multiples of $k$ strictly in increasing order, so the first miss is by definition the smallest missing multiple. The set makes each membership test constant-time, and termination is guaranteed without any hand-picked bound: the array has at most $n$ distinct values, so at most $n$ consecutive multiples can be present, and the $(n+1)$-th candidate — at most $101k$ — must be missing. Every candidate before the returned one is present by the loop's own logic, which is exactly the minimality condition.

## Complexity

- **Time:** $O(n)$ — building the set, plus at most $n + 1$ loop iterations with $O(1)$ checks each.
- **Space:** $O(n)$ for the set.

## Edge cases

- $k = 1$: the answer is the smallest positive integer missing from the array.
- No multiple of $k$ is present, so $k$ itself is returned — `[1,4,7,10,15]` with $k = 5$ gives $5$.
- `[8,2,3,4,6]` with $k = 2$: $2, 4, 6, 8$ are present, $10$ is missing.
- Duplicates in the array do not affect the set, so they cannot mask a present multiple.
- Non-multiples in the array are simply ignored; they never shift the scan.
- The answer can exceed $100$ (up to $101k$), so the scan must not assume candidates stay within the value bound.