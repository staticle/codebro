Return every fraction strictly between 0 and 1, in lowest terms, whose denominator is at most `n`, in any order. The naive trap is generating all pairs `i/j` and deduplicating by value afterwards: `"2/4"` and `"1/2"` denote the same fraction, so a post-processing set is needed - and comparing floating-point values or raw strings risks misses and wasted work.

## The key observation

For $1 \le i < j \le n$ the value $i/j$ already lies in $(0, 1)$, and it is in lowest terms exactly when $\gcd(i, j) = 1$. So the gcd test *is* the deduplication: enumerate only pairs that are coprime and no pair is ever produced twice. The condition $i < j$ gives the "< 1" bound while $i \ge 1$ gives "> 0", and letting $j$ run up to and including `n` covers every allowed denominator.

## Approach

- Loop the numerator `i` from 1 to `n-1`; `i = n` is useless because `j > i` and `j <= n`.
- Loop the denominator `j` from `i+1` to `n`.
- If `gcd(i, j) == 1`, emit the string `i/j`.
- Return the collected list.

```text
ans = []
for i = 1 .. n-1:
    for j = i+1 .. n:
        if gcd(i, j) == 1:
            ans.append(str(i) + "/" + str(j))
return ans
```

Every emitted pair satisfies $0 < i/j < 1$, has denominator $j \le n$ and is reduced because $\gcd(i,j)=1$, so it is a valid simplified fraction. Conversely any simplified fraction $a/b$ with $b \le n$ has $a < b$ (its value is below 1), $\gcd(a,b)=1$, and $b \le n$, so it is generated exactly once at $(i, j) = (a, b)$. Distinct coprime pairs are distinct fractions, so the output has no duplicates. The Euclidean algorithm behind `gcd` is where all the work per pair goes.

## Complexity

- **Time:** $O(n^2 \log n)$ - about $n^2/2$ pairs, each costing $O(\log n)$ for the gcd.
- **Space:** $O(n^2)$ for the output, which is inherent: the number of reduced fractions with denominator at most `n` grows like $3n^2/\pi^2$.

## Edge cases

- `n = 1`: both loops are empty, returns `[]`.
- `n = 2`: returns `["1/2"]`.
- Numerator 1: always coprime to `j`, so every `1/j` appears.
- `i = j` is excluded (`j` starts at `i+1`), so `1/1` never appears.
- Denominator `n` itself must be included, so the inner bound is `j <= n`, not `j < n`.
