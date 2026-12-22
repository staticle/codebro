Xiaokou's worn keyboard has 26 keys and each key can be pressed at most `k` times; after exactly `n` presses, count the distinct strings he could have produced, modulo $10^9+7$. The binding constraint is $n \le 26k$ with $k \le 5$: the multiplicity of every letter is tiny, so a DP indexed by presses used and letters available is cheap. The naive trap is to enumerate compositions of `n` into 26 parts bounded by `k` and sum multinomials - exponential in the number of letters - or to attempt inclusion-exclusion over letters that exceed `k`, which needs careful correction terms.

## The key observation

Build the string one letter at a time. When the $j$-th letter is introduced with multiplicity $h$ in a string of length $i$, the only thing that matters is which $h$ of the $i$ positions it occupies: $\binom{i}{h}$ choices. The remaining $i-h$ positions are an arbitrary valid string over the first $j-1$ letters.

## Approach

Let `f[i][j]` be the number of strings of length `i` using only the first `j` letters, each at most `k` times. Every letter may be unused, so `f[0][j] = 1`. For `i >= 1` and `j >= 1`, sum over the multiplicity `h` of letter `j`:

```text
f[0][j] = 1 for all j in 0..26
for i in 1..n:
    for j in 1..26:
        for h in 0..min(k, i):
            f[i][j] = (f[i][j] + f[i-h][j-1] * C(i, h)) mod 1e9+7
return f[n][26]
```

`C(i, h)` is precomputed with Pascal's triangle. The answer is `f[n][26]`: all 26 letters available, exactly `n` presses.

The invariant is that `f[i][j]` equals the number of length-`i` strings over letters $1..j$ with no letter used more than `k` times. The base case is the empty string. For the step, partition strings by `h`, the number of times letter `j` appears; choosing its positions contributes $\binom{i}{h}$ and the prefix contributes `f[i-h][j-1]`. These classes are disjoint and cover every valid string, so the sum is exact. Induction on `i` and `j` proves the final entry is the required count.

## Complexity

- **Time:** $O(26 \cdot n \cdot k)$ for the DP, plus $O(nk)$ for the binomials.
- **Space:** $O(26n)$ for the table; rolling rows could reduce it to $O(n)$.

## Edge cases

- `k = 1`: each letter at most once, so the answer is the falling factorial $26 \cdot 25 \cdots (26-n+1)$.
- `n = 26k`: every letter must be used exactly `k` times.
- `n > 26k` (outside the stated constraints): the DP naturally returns 0.
- Repeated letters are the whole point - a multinomial over a composition counts arrangements, not distinguishable letters.
- `n = 1`: 26.
- The modulo is applied at every addition, so intermediate values never overflow.
