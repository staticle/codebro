Given a string `s`, count the substrings whose characters are all equal, modulo $10^9+7$. The length bound $n \le 10^5$ rules out enumerating all $O(n^2)$ substrings and testing each one, and the modulo hints that the raw count is quadratic. The constraint that matters is that homogeneity is a property of runs: a substring is homogenous exactly when it sits entirely inside one maximal block of equal characters.

## The key observation

Break `s` into maximal runs of equal characters. A run of length $c$ contains $c(c+1)/2$ homogenous substrings - one for each choice of start and end inside the run - and every homogenous substring lies in exactly one run. So the answer is the sum of the triangular numbers of the run lengths, reduced modulo $10^9+7$.

## Approach

1. Set `i = 0`.
2. Advance `j` while `j < n` and `s[j] == s[i]`; now `[i, j)` is one maximal run.
3. Add `cnt * (cnt + 1) / 2` with `cnt = j - i` to the answer and reduce modulo $10^9+7$.
4. Set `i = j` and repeat until `i == n`.

```text
MOD = 10^9 + 7
i = 0, ans = 0
while i < n:
    j = i
    while j < n and s[j] == s[i]:
        j += 1
    cnt = j - i
    ans = (ans + cnt * (cnt + 1) / 2) mod MOD
    i = j
return ans
```

The inner scan stops exactly at the first character different from `s[i]`, so `[i, j)` is a maximal run, and advancing `i` to `j` partitions the string into such runs. Any homogenous substring has all-equal characters and is contiguous, hence it is contained in the unique maximal run holding its characters, and it is counted exactly once by the triangular formula for that run. Summing over runs therefore neither misses nor double counts, and reducing modulo after each run keeps the value in range without changing the residue.

## Complexity

- **Time:** $O(n)$ - `i` and `j` only move forward, so each character is inspected a constant number of times.
- **Space:** $O(1)$ - a handful of counters; the input string is not copied.

## Edge cases

- A single character: one run of length 1, answer 1.
- All identical, `"zzzzz"`: $5 \cdot 6 / 2 = 15$.
- All distinct, `"xy"`: two runs of length 1, answer 2.
- The final run must be flushed - the loop ends when `i = j = n`, which the pseudocode handles naturally.
- `cnt * (cnt + 1) / 2` reaches about $5 \cdot 10^9$ for $n = 10^5$; 64-bit arithmetic (or Python integers) is required before the modulo.
- The result may legitimately be 0 when the true count is a multiple of the modulus.
