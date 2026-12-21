You are given a list of equal-length words and a target. You build the target left to right; the $i$-th target character is taken from some word's column $k$, and after using column $k$, every column $\le k$ of every word becomes unusable. Count the ways, modulo $10^9+7$. The naive trap is enumerating word-and-column choices per target character - exponential - or forgetting that used columns must strictly increase with each target character.

## The key observation

Only the column index matters for availability, and within a column only character counts matter. Let `cnt[j][c]` be the number of words whose $j$-th character is $c$. Choosing column $j$ for target character $i$ multiplies the number of ways by `cnt[j][target[i]]`, regardless of which word was used before - columns are shared across all words, so no per-word state is needed.

## Approach

Let $m$ be the target length and $n$ the word length. Define $f[i][j]$ as the number of ways to form the first $i$ target characters using only the first $j$ columns. Then $f[0][j] = 1$ for every $j$, and for $i \ge 1$, $j \ge 1$:

$$f[i][j] = f[i][j-1] + f[i-1][j-1] \cdot cnt[j-1][target[i-1]]$$

The first term skips column $j-1$; the second uses it for target character $i-1$, with `cnt` choices. The answer is $f[m][n]$. The reference's memoized recursion explores the same recurrence from the other direction.

```text
cnt[j][c] = number of words with character c at column j
f = (m+1) x (n+1) zeros
f[0][j] = 1 for all j
for i in 1 .. m:
    for j in 1 .. n:
        f[i][j] = (f[i][j-1] + f[i-1][j-1] * cnt[j-1][target[i-1]]) % MOD
return f[m][n]
```

The recurrence partitions all valid ways by the fate of the last column: either column $j-1$ is unused (left term), or it supplies the last target character (right term). Because used columns must be strictly increasing, every way has a unique set of used columns in increasing order and is counted exactly once by the path of skip-or-use decisions. The character-count factor is independent per column, so multiplying is correct. Induction on $i+j$ shows $f[i][j]$ equals the true count, and the modulus is applied at every step to keep values bounded.

## Complexity

- **Time:** $O(W \cdot n + m \cdot n)$, where $W$ is the number of words: building the counts scans every character once, and the DP fills $(m+1)(n+1)$ states in constant time each.
- **Space:** $O(26n + mn)$; a rolling row reduces the DP to $O(n)$.

## Edge cases

- Target longer than the words ($m > n$): the answer is $0$, since each target character needs its own column.
- A target character absent from all columns: its factor is zero, so the result is zero.
- One word, one column, length-1 target: answer is `1` if the character matches, else `0`.
- Large counts: every addition and multiplication is reduced modulo $10^9+7$.
- Repeated characters in the target: the DP still forces each to a later column than the previous one.
