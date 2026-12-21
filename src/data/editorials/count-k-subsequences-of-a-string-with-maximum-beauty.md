The beauty of a k-subsequence depends only on which characters it uses, not on which occurrences, and each character may appear at most once. So the problem splits in two: choose the best set of `k` characters, then count the index-distinct subsequences that realize that set. The trap is enumerating subsequences - there can be exponentially many - while the beauty is just a sum of character frequencies.

## The key observation

For a fixed set `S` of characters the beauty is `sum of f(c)`, so the maximum is attained by taking the `k` characters with the largest frequencies. For counting: `S` can be realized in `prod over c in S of f(c)` ways, because a subsequence is distinguished by the occurrence index chosen for each character.

## Approach

Count frequencies of the 26 letters. If fewer than `k` distinct characters exist, return `0`. Sort the frequencies descending. Let `val = vs[k-1]` be the cutoff, `x` the number of frequencies equal to `val`, and, after consuming every frequency strictly greater than `val`, let `t` be how many of the tied characters are still needed. Every maximum set consists of all strictly-greater characters plus any `t` of the `x` tied ones. Multiply the strictly greater frequencies, `C(x, t)` and `val^t`, modulo `10^9 + 7`. Since `x <= 26`, `C(x, t)` comes from a Pascal triangle and `val^t` from fast modular exponentiation.

```text
freq = counts per character
if distinct(freq) < k: return 0
vs = freq sorted descending
val = vs[k-1]
x = count of val in vs
t = k - count of entries > val
ans = product of entries > val mod MOD
ans = ans * C(x, t) mod MOD
ans = ans * pow(val, t, MOD) mod MOD
return ans
```

Any maximum-beauty set must use the `k` largest frequencies: if it used a smaller frequency `b` while a larger `a` was left out, swapping raises the beauty. Hence the maximum sets are exactly those containing every frequency above the cutoff and `t` of the `x` at the cutoff, and there are `C(x, t)` of them. For each set the number of index choices is the product of its frequencies; different sets have different character sets, so no subsequence is counted twice. The product factors exactly as the reference computes it.

## Complexity

- **Time:** `O(|s| + 26 log 26)` for counting and sorting; `O(x^2)` for the triangle (or `O(x)` with a direct combination), `O(log t)` for the power.
- **Space:** `O(1)` - at most 26 frequencies and a `27 x 27` triangle.

## Edge cases

- Fewer than `k` distinct characters: no valid k-subsequence, return `0`.
- `k` equals the number of distinct characters: every character is used, so the answer is the product of all frequencies.
- Many frequencies tied at the cutoff: they are interchangeable in beauty, and `C(x, t)` counts the choices.
- All frequencies equal (e.g. each letter once): `val = 1` and the answer is `C(x, k)`.
- `k = 1`: the answer is the largest frequency, i.e. the count of the most frequent letter.
