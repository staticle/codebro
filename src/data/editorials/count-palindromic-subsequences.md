Count the palindromic subsequences of length exactly five in a digit string, modulo $10^9+7$. Every such subsequence has the form $d_1 d_2 d_3 d_2 d_1$. The naive trap is enumerating all five-index choices - $O(n^5)$ - or running a general subsequence DP over all lengths; the reference instead precomputes, for every position, how many digit pairs of each kind lie on each side.

## The key observation

A length-five palindrome is pinned by its center position $i$ and the two outer digits $j, k$: the left half must contain a $j$ before a $k$, and the right half a $k$ before a $j$. If we knew, for every $i$, $j$, $k$, the number of left $j \ldots k$ pairs and right $k \ldots j$ pairs, the answer would be their product summed over all centers. There are only $10 \times 10$ digit pairs, so those tables can be built incrementally in $O(100n)$.

## Approach

`pre[i][j][k]` counts index pairs $p < q < i$ with `s[p] = j` and `s[q] = k`. Scanning left to right, copy the previous table and, for the new digit `v`, add to `pre[i][j][v]` the count of earlier `j` digits; then increment that count.

`suf[i][j][k]` counts pairs $i \le p < q$ with `s[p] = k` and `s[q] = j`. It is built right to left the same way: the new digit `v` at `i` is the earlier member of each pair, so it adds `count[j]` to `suf[i][j][v]` for every later digit `j`.

Finally, for each center `i`, add `pre[i-1][j][k] * suf[i+1][j][k]` for all `j`, `k`.

```text
pre = zeros(n + 2, 10, 10)
c = [0] * 10
for i = 1..n:
    v = digit(s[i-1])
    pre[i] = pre[i-1]
    for j in 0..9: pre[i][j][v] += c[j]
    c[v] += 1

suf = zeros(n + 2, 10, 10)
c = [0] * 10
for i = n..1:
    v = digit(s[i-1])
    suf[i] = suf[i+1]
    for j in 0..9: suf[i][j][v] += c[j]
    c[v] += 1

ans = 0
for i = 1..n:
    for j in 0..9:
        for k in 0..9:
            ans = (ans + pre[i-1][j][k] * suf[i+1][j][k]) mod (10^9+7)
return ans
```

The invariant is that after the forward pass `pre[i][j][k]` is exactly the number of `j`-then-`k` pairs strictly before `i`, and symmetrically `suf[i][j][k]` is the number of `k`-then-`j` pairs at or after `i`. Each palindrome has a unique center index and a unique choice of left pair and right pair, so the product counts each one once; summing over centers and digit pairs is therefore exact. Reducing modulo after every addition keeps values bounded.

## Complexity

- **Time:** $O(100n)$, i.e. $O(n)$ with a constant factor of 100 - two table passes plus one combination pass.
- **Space:** $O(100n)$ for the two prefix/suffix tables.

## Edge cases

- Length below 5 - no center has both a left and a right pair, so the answer is `0`.
- All digits equal - every length-five choice is a palindrome, giving $\binom{n}{5} \bmod (10^9+7)$.
- Leading or repeated zeros - handled like any other digit; there is no numeric interpretation.
- Very large answers - the modulo is applied during accumulation, and C++ multiplies into a 64-bit value.
- Different centers can produce the same digit string; they are distinct subsequences and are counted separately.
