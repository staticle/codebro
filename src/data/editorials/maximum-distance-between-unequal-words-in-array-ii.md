Find the maximum distance $j - i + 1$ over index pairs whose words differ, with $n$ up to $10^5$. Note the distance convention: it counts both endpoints, so adjacent unequal words give $2$. Checking all $O(n^2)$ pairs is $10^{10}$ string comparisons — too slow — and the natural instinct, "anchor one endpoint and scan for the first mismatch," only covers pairs that touch an end of the array. The reference solution shows the array's two endpoints are enough to certify the global optimum.

## Approach

Scan every index once. For each $i$, if `words[i] != words[0]` record candidate $i + 1$ (the distance of pair $(0, i)$); if `words[i] != words[n-1]` record candidate $n - i$ (the distance of pair $(i, n-1)$). Return the maximum.

```text
ans = 0
for i in 0 .. n - 1:
    if words[i] != words[0]:
        ans = max(ans, i + 1)
    if words[i] != words[n - 1]:
        ans = max(ans, n - i)
return ans
```

Correctness: every recorded candidate is the distance of a genuinely valid pair, so the answer never exceeds the optimum. For the lower bound, take an optimal pair $(i, j)$ with $j \ge i$ and distance $j - i + 1$. If `words[j] != words[0]`, the loop at index $j$ records $j + 1$, the distance of valid pair $(0, j)$; since $j + 1 \ge j - i + 1$ and no valid pair exceeds the optimum, the candidate equals the optimum. Otherwise `words[j] == words[0]`, hence `words[i] != words[0]`. If `words[i] != words[n-1]`, the loop at $i$ records $n - i$, the distance of valid pair $(i, n-1)$, and $n - i \ge j - i + 1$ because $n - 1 \ge j$ — again the optimum. The last case is `words[i] == words[n-1]`; then the endpoints differ, `words[n-1] != words[0]`, the loop at $n - 1$ records $n$, and pair $(0, n-1)$ itself achieves $n$.

## Complexity

- **Time:** $O(n)$ comparisons; each compares strings of length at most $10$, so effectively linear.
- **Space:** $O(1)$ beyond the input.

## Edge cases

- All words equal: no candidate is ever recorded, the answer is $0$ (`["z","z","z"]`).
- A single word: both endpoint checks fail for $i = 0$, returning $0$.
- The optimum can be an interior pair certified by an endpoint check — `["a","b","c","a","a"]` returns $4$ via the pair $(1, 4)$, recorded as `n - i` at $i = 1$.
- Adjacent unequal words contribute distance $2$, not $1$, because of the $+1$ convention.
- Duplicate words at the endpoints do not break the argument: the case split above only uses one endpoint at a time.