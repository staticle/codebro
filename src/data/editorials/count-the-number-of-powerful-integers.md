Count integers in $[start, finish]$ that end with the digit string $s$ and have every digit at most $limit$. $finish$ can be $10^{15}$, so enumeration is out; counting up to a bound and subtracting is the way. The trap is handling the suffix naively: the forced suffix interacts with the bound's prefix, and numbers shorter than $s$ cannot be powerful at all.

## Approach

Let $F(v)$ be the number of powerful integers in $[1, v]$ and return $F(finish) - F(start-1)$. For a bound $t = str(v)$, run a digit DP over positions from the left, with a `tight` flag meaning the prefix chosen so far equals $t$'s prefix (otherwise it is already smaller and the rest is free). Leading zeros are allowed, which correctly counts shorter numbers. If $|t| < |s|$ there is nothing to count. When the remaining positions equal $|s|$, the suffix is forced to $s$: if tight, it is valid only when $s \le t[pos:]$; if free, exactly one completion. Otherwise try each digit $i$ from 0 to $\min(limit, t[pos])$, or $\min(limit, 9)$ when free, and recurse with `tight and i == t[pos]`. Results for free states are memoized on `pos`.

```text
F(v):
    t = str(v)
    if len(t) < len(s): return 0
    dfs(pos, tight):
        if len(t) - pos == len(s):
            return (s <= t[pos:]) if tight else 1
        up = min(limit, int(t[pos]) if tight else 9)
        total = 0
        for i in 0..up:
            total += dfs(pos+1, tight and i == int(t[pos]))
        return total          # memoize when not tight
    return dfs(0, True)

return F(finish) - F(start-1)
```

The invariant is that `dfs(pos, tight)` counts the ways to fill positions $pos \ldots$ of a $|t|$-digit string whose earlier digits are fixed - equal to $t$'s prefix if tight, arbitrary otherwise - with all digits $\le limit$ and the final $|s|$ digits exactly $s$. The forced-suffix base case is the only place $s$ is checked; the tight comparison is a plain string compare because both strings have equal length there. The digit loop partitions completions by the next digit, so the sum is exact. Subtracting the two bounds yields the range count.

## Complexity

- **Time:** $O(|t| \cdot 10)$ per bound - at most 16 positions with 10 digit choices, and only free states are memoized.
- **Space:** $O(|t|)$ for the memo table and recursion.

## Edge cases

- $start = 1$: the bound is $0$; `t = "0"` with $|t| < |s|$, or a failed suffix check, gives 0.
- $finish < s$ numerically: no number can end with $s$, answer 0.
- $s$ has the same length as $finish$: only the all-tight path matters.
- $limit = 9$: every digit is allowed, so the answer is just the number of values ending in $s$.
- A digit of $s$ greater than $limit$: excluded by the constraints, but the suffix base case would reject it.
- Leading zeros: allowed in the representation, so shorter powerful numbers are counted exactly once; $s$ has no leading zero, so 0 itself is never counted.
