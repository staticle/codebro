Given up to $10^4$ digits, choose any subset and order them to form the largest possible multiple of 3, returned as a string without unnecessary leading zeros, or `""` if none exists. Enumerating subsets is exponential, and the greedy "remove the smallest digit with the wrong remainder" approach is fast but has fiddly corner cases around zeros and empty results. The reference instead runs a tiny DP over the three possible remainders.

## The key observation

A number is divisible by 3 exactly when its digit sum is. Any unused zero can be appended for free, so a maximum-length selection contains every zero. If that selection has a nonzero digit, arranged in descending order it is worth at least $10^{|A|-1}$, which beats every number with fewer than $|A|$ digits; among selections of equal length, descending order maximizes the value. If the best selection is all zeros, the answer is simply `0`.

## Approach

1. Sort the digits ascending.
2. Let $f[i][j]$ be the maximum length of a subsequence of the first $i$ digits whose sum is $j \pmod 3$, with $f[0][0] = 0$ and all others $-\infty$.
3. Transition: skip digit $i$, giving $f[i-1][j]$; or take it, giving $f[i-1][(j - d) \bmod 3] + 1$. Keep the maximum.
4. If $f[n][0] \le 0$, no non-empty selection is divisible - return `""`.
5. Walk back from $(n, 0)$: if taking digit $i-1$ achieves the current optimum, take it and move to remainder $(j - d) \bmod 3$; otherwise skip it.
6. Strip leading zeros, keeping one digit if everything is zero.

```text
sort(digits)
f[0][0] = 0, f[0][1] = f[0][2] = -inf
for i in 1 .. n:
    for j in 0 .. 2:
        f[i][j] = max(f[i-1][j], f[i-1][(j - digits[i-1]) mod 3] + 1)
if f[n][0] <= 0: return ""
j = 0, out = []
for i in n .. 1:
    k = (j - digits[i-1]) mod 3
    if f[i-1][k] + 1 == f[i][j]:
        out.push(digits[i-1])
        j = k
strip leading zeros from out, keeping one digit if all zero
return join(out)
```

The DP has optimal substructure: an optimal selection for the first $i$ digits either uses digit $i$ or not, and each case reduces to an optimal selection for $i-1$, of which the recurrence takes the best. Backtracking follows tight transitions, so it reconstructs a selection of length $f[n][0]$ with remainder 0, and it visits digits from largest to smallest, emitting them in descending order - the largest arrangement of that length. If the selection is all zeros, stripping leaves the single digit `0`, which is the correct answer.

## Complexity

- **Time:** $O(n \log n)$ for the sort plus $O(n)$ for the 3-state DP and reconstruction.
- **Space:** $O(n)$ for the DP table, or $O(1)$ if only the length were needed.

## Edge cases

- `digits = [1]`: the sum is not divisible, $f[n][0]$ is $-\infty$, returns `""`.
- All zeros: returns `"0"` rather than an empty string.
- Leading zeros in the selection, e.g. `[0,0,3]`: stripped to `"300"`.
- Digits already containing a valid multiple: the longest divisible selection is used, not any shorter one.
- A digit sum divisible by 3: every digit is taken.
