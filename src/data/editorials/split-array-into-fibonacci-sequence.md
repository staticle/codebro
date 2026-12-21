We must cut the digit string `num` into at least three pieces whose integer values form a Fibonacci-like sequence: each term is the sum of the previous two, every term is non-negative and fits in a signed 32-bit integer, and no piece has a leading zero unless the piece is exactly `"0"`. Any valid split is accepted; return `[]` if none exists.

With up to 200 digits, the number of possible splits is exponential, so brute-force enumeration is hopeless. The constraint that saves us is the 32-bit bound: each term has at most 10 digits, and once two consecutive terms are fixed, every later term is forced to be their sum. A greedy choice for the first two terms is not safe - a pair that looks plausible can dead-end, so failed choices must be undone.

## Approach

The reference backtracks over the end of the next term. `ans` holds the terms chosen so far, and `dfs(i)` decides the term starting at index `i`:

1. If `i == n`, return true if and only if `ans` has at least three terms.
2. Extend `x` one digit at a time, for `j` from `i` to `n - 1`.
3. Stop extending when the piece would have a leading zero (`j > i` and `num[i] == '0'`), when `x` exceeds $2^{31}-1$, or when `ans` already has two terms and `x` exceeds their sum - every later extension is even larger.
4. If fewer than two terms exist, or `x` equals the sum of the last two, append `x`, recurse from `j + 1`, and stop on success; otherwise pop `x` and try a longer piece.
5. If every choice fails, return false. The top-level answer is whatever `ans` contains.

```text
dfs(i):
    if i == n: return len(ans) > 2
    x = 0
    for j in i..n-1:
        if j > i and num[i] == '0': break
        x = 10*x + digit(num[j])
        if x > 2^31 - 1: break
        if len(ans) >= 2 and x > ans[-2] + ans[-1]: break
        if len(ans) < 2 or x == ans[-2] + ans[-1]:
            ans.append(x)
            if dfs(j+1): return true
            ans.pop()
    return false
```

Invariant: whenever `dfs(i)` is called, `ans` is a Fibonacci-like prefix that uses exactly the digits before `i`. The pruning rules never discard a valid completion: a multi-digit piece starting with `0` is invalid by definition; a value above $2^{31}-1$ is invalid and can only grow; and if `x` already exceeds the required sum, extending it further keeps it above the sum, so it can never match. Every valid split corresponds to one branch of the search - its first two terms are accepted freely, and each later term equals the sum of the previous two - so if a valid split exists the DFS finds it. It returns true only after consuming all digits with at least three terms.

## Complexity

- **Time:** $O(n^3)$ in the worst case - $O(n^2)$ choices for the first two cut positions, and validating a choice walks at most $n$ digits. The 32-bit cap limits each term to 10 digits, making the search effectively linear in practice.
- **Space:** $O(n)$ for the chosen sequence and the recursion depth.

## Edge cases

- `num = "0123"` - the first piece cannot be `"01"`, so `[]`.
- `num = "000"` - `[0,0,0]` is valid; a lone `"0"` piece is allowed.
- `num` shorter than 3 digits - no three pieces, `[]`.
- A term exceeding $2^{31}-1$ - pruned, and the search backtracks.
- `num = "1101111"` - `[11,0,11,11]` is one accepted answer.
- `num = "112358130"` - every split dead-ends, `[]`.
