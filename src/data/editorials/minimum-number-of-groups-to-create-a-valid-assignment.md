Balls carry numbers and must be sorted into boxes. A box may only contain balls with the same number, a number may be spread over several boxes, and the largest box may hold at most one more ball than the smallest box. With up to $10^5$ balls, the values themselves are irrelevant beyond their multiplicities: what matters is the frequency of each distinct number.

## The key observation

Suppose the smallest box has size $k$. Then every box has size $k$ or $k+1$. A number that occurs $v$ times must be split into $g$ boxes with $k g \le v \le (k+1) g$. So $g$ must be at least $\lceil v/(k+1) \rceil$, and that smallest $g$ is realizable exactly when $\lceil v/(k+1) \rceil \le \lfloor v/k \rfloor$. Writing $v = a k + b$ with $0 \le b < k$, this inequality collapses to $a \ge b$ - precisely the test `v // k >= v % k`. If it fails for any frequency, this $k$ is impossible.

Also, $k$ can never exceed the smallest frequency, and the box count $(v+k)/(k+1)$ is non-increasing in $k$. So scanning $k$ downward from the smallest frequency and returning the first feasible total is optimal.

## Approach

Count frequencies, then try each candidate $k$ from `min(freq)` down to $1$. For every frequency $v$, reject $k$ when `v // k < v % k`; otherwise add $\lceil v/(k+1) \rceil = (v+k)//(k+1)$ boxes. Return the first total that survives all frequencies. The loop always terminates because $k=1$ always works (every $v$ splits into boxes of size 1 or 2).

```text
freq = occurrence count of each distinct value
for k from min(freq) down to 1:
    total = 0
    for v in freq:
        if v // k < v % k:
            total = 0
            break
        total += (v + k) // (k + 1)
    if total > 0:
        return total
```

For a fixed $k$, the inner loop accepts it exactly when every frequency can be written as a sum of $g$ terms each equal to $k$ or $k+1$ for some common $g$ - the feasibility interval $[\lceil v/(k+1) \rceil, \lfloor v/k \rfloor]$ is nonempty - and then uses the smallest such $g$ per value, which minimizes boxes. Any valid assignment has some smallest box size $k'$, which the scan visits and accepts no later than any smaller candidate; since the per-value box count never increases as $k$ grows, the first accepted $k$ yields the global minimum. Every accepted $k$ also corresponds to a concrete packing, by distributing each $v$ as evenly as possible over its $g$ boxes.

## Complexity

- **Time:** `O(n)` - counting takes `O(n)`, and if there are $u$ distinct values, the scan performs at most `u * min(freq) <= n` inner steps, since each frequency is at least the minimum.
- **Space:** `O(u)` - one counter per distinct value.

## Edge cases

- A single distinct value needs one box, whatever its count.
- Frequencies that leave a remainder too large for $k$ (for example $v = 5$ with $k = 3$) are rejected rather than rounded.
- `k = 1` is always accepted, so the function never falls off the loop.
- `n = 1`: one ball, one box.
