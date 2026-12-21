Count substrings of a binary string in which the number of ones is at least the square of the number of zeros. With $n \le 4 \cdot 10^4$, enumerating all $O(n^2)$ substrings is too slow, so the quadratic condition has to be turned into a bound on how many zeros a dominant substring can contain.

## The key observation

If a substring has $k$ zeros and is dominant, it has at least $k^2$ ones, hence $k^2 \le n$ and $k \le \sqrt n$ (at most about 200). So group substrings by left endpoint $i$ and zero count $k$, and only ever consider $k \le \sqrt n$.

## Approach

Precompute `nxt[i]`, the first zero at or after $i$ (`n` if none). For a fixed left endpoint, walk zero by zero. After processing $k$ zeros, let $j$ be the position of the $k$-th zero ($j = i$ when $k = 0$) and `nextZero = nxt[j+1]`. Every substring starting at $i$ with exactly $k$ zeros ends anywhere in $[j, nextZero - 1]$, and its ones count is largest at the right end: $cnt1 = (nextZero - i) - k$. Moving the end one step left removes a single one, so dominance (ones $\ge k^2$) holds for exactly the last $cnt1 - k^2 + 1$ ends when $cnt1 \ge k^2$, clamped by the $nextZero - j$ available ends. Then jump to the next zero with $k+1$ zeros.

```text
n = len(s)
nxt[n] = n
for i from n - 1 down to 0:
    nxt[i] = nxt[i + 1]
    if s[i] == '0':
        nxt[i] = i

ans = 0
for i from 0 to n - 1:
    k = (s[i] == '0') ? 1 : 0
    j = i
    while j < n and k * k <= n:
        nextZero = nxt[j + 1]
        cnt1 = (nextZero - i) - k
        if cnt1 >= k * k:
            ans += min(nextZero - j, cnt1 - k * k + 1)
        j = nextZero
        k += 1
return ans
```

Every substring has a unique pair (left endpoint, zero count), so the groups partition all substrings and the sum counts each valid one exactly once. Within a group the end positions form a contiguous range and the ones count decreases by one per step left, which makes the clamped formula exact. The loop cutoff $k^2 > n$ is safe because no substring of length at most $n$ can then satisfy ones $\ge k^2$.

## Complexity

- **Time:** $O(n\sqrt n)$ - each left endpoint visits at most $\sqrt n + 1$ zero blocks.
- **Space:** $O(n)$ for `nxt`.

## Edge cases

- All ones - every substring is dominant, counted by the $k=0$ groups as $n(n+1)/2$.
- All zeros - no substring is dominant, answer 0.
- A single `0` - answer 0; a single `1` - answer 1.
- Zeros beyond $\sqrt n$ in a substring are never enumerated and can never be dominant anyway.
- `s[i] == '1'` starts with $k = 0$, so leading ones are counted before any zero.
