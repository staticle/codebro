Count substrings of `s` whose first and last character are both `c`. With `|s| <= 10^5`, enumerating all `O(n^2)` substrings and testing endpoints is too slow. A two-pointer scan is tempting but unnecessary: the count depends only on how many times `c` occurs. The reference collapses it to a closed form.

## The key observation

A substring starts and ends with `c` exactly when its endpoints are occurrences of `c` (the same occurrence is allowed - a length-1 substring). If `c` appears `t` times, each pair of occurrences `i <= j` determines exactly one qualifying substring, so the answer is the number of pairs with repetition: `t + C(t,2) = t(t+1)/2`.

For `"abada"` with `c = 'a'`, the occurrences are at positions 0, 2, 4, so `t = 3` and the answer is `3 + 3 = 6` - the substrings `"a"` (three times), `"aba"` (twice) and `"abada"`.

## Approach

Count the occurrences and apply the formula. No positions are needed, only `t`. A scan that accumulates the running count and adds it at each occurrence computes the same thing incrementally.

```text
t = number of occurrences of c in s
return t * (t + 1) / 2
```

Why correct: the map from occurrence pairs `(i, j)` with `i <= j` to the substrings between them is a bijection onto the qualifying substrings - endpoints are occurrences of `c` by construction, and every qualifying substring has a unique first and last occurrence. There are `t` pairs with `i == j` and `C(t,2)` with `i < j`, giving the formula.

## Complexity

- **Time:** `O(n)` - one pass to count.
- **Space:** `O(1)`.

## Edge cases

- `c` absent: `t = 0`, answer 0.
- All characters `c` (`"zzz"`): every substring qualifies, `n(n+1)/2 = 6`.
- `t = 1`: answer 1, the single-character substring.
- `"ababab"` with `c = 'a'`: `t = 3`, answer 6.
- `n = 10^5` all `c`: the answer is about `5 * 10^9`, which overflows a 32-bit integer - the total must be 64-bit.
