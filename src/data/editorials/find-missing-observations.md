You are given the `m` observed rolls, the integer `mean` of all `n + m` rolls, and `n`. Return any `n` values in $1..6$ whose addition makes the overall average exactly `mean`, or an empty array if impossible. With $n, m \le 10^5$, trying combinations of missing values is out; the only real question is the total the missing rolls must reach.

## The key observation

The overall sum must be $(n+m) \cdot \text{mean}$. The known rolls contribute their own sum, so the missing `n` values must add up to $s = (n+m)\cdot\text{mean} - \sum \text{rolls}$. Since each missing value lies in $[1, 6]$, such values exist exactly when $n \le s \le 6n$.

## Approach

If $s$ is out of range, return `[]`. Otherwise spread $s$ as evenly as possible over `n` dice: give every die $\lfloor s/n \rfloor$ and hand out the remainder $s \bmod n$ one at a time.

```text
m = len(rolls)
s = (n + m) * mean - sum(rolls)
if s < n or s > 6 * n:
    return []
ans = [s // n] * n
for i in 0..(s % n) - 1:
    ans[i] += 1
return ans
```

Every generated value is legal: $\lfloor s/n \rfloor \ge 1$ and the increased values reach at most $\lceil s/n \rceil \le 6$. The array sums to $n \lfloor s/n \rfloor + s \bmod n = s$, so the combined sum is exactly $(n+m)\cdot\text{mean}$ and dividing by $n+m$ gives `mean`. If $s < n$ or $s > 6n$, no choice of `n` values in $[1,6]$ can reach $s$ - the minimum is $n$ and the maximum $6n$ - so `[]` is correct. The judge accepts any valid answer, so even spreading is a safe choice.

## Complexity

- **Time:** $O(m + n)$ - one pass over `rolls` to sum, one to build `n` values.
- **Space:** $O(n)$ - the returned array; apart from it, $O(1)$.

## Edge cases

- `s = n`: every missing roll is 1.
- `s = 6n`: every missing roll is 6.
- `mean = 1` with any roll above 1: `s` goes negative - impossible.
- `mean = 6` with any roll below 6: `s > 6n` - impossible.
- `n = 1`: the single missing value is `s` itself, valid exactly when $1 \le s \le 6$.
- Divisibility: `s` is always an integer because `mean` and all terms are integers.
