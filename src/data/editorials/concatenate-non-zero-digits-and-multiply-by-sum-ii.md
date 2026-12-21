Answer $q$ queries on a digit string: for each `[l, r]`, let `x` be the concatenation of the non-zero digits of `s[l..r]` and `sum` the sum of those digits; return `x * sum` modulo $10^9+7$. With $m, q \le 10^5$, slicing the substring per query costs $O(m)$ each - up to $10^{10}$ character copies - so every query must be answered from precomputed prefix data in constant time.

## The key observation

`x` is not a plain substring value: zeros vanish, so positions compact. Prefix composition fixes this. Define `p[i]` as the (mod-reduced) value of the non-zero digits of `s[0..i-1]` concatenated. The non-zero digits of the range are the prefix's non-zero digits followed by the range's own, so the range's value is `p[r+1] - p[l] * 10^{n0}`, where `n0` is the number of non-zero digits in the range: the prefix part must be shifted left past the range's `n0` surviving digits.

## Approach

Build three prefix arrays in one left-to-right pass: `sum_d` (digit sums), `cnt_n0` (count of non-zero digits), and `p`, where `p[i] = p[i-1] * 10 + d (mod M)` if `d > 0` else `p[i] = p[i-1]`. Also tabulate powers of ten mod $M$. Each query is then pure arithmetic.

```text
n0 = cnt_n0[r+1] - cnt_n0[l]
sd = sum_d[r+1] - sum_d[l]
x = (p[r+1] - p[l] * pow10[n0]) mod M   # add M before reducing
answer = x * sd mod M
```

The invariant is that `p[i]` equals the mod value of the concatenation of the prefix's non-zero digits: zeros leave `p` unchanged, and each non-zero digit appends one decimal place. For a query, `p[l]` represents the non-zero digits before `l`; in the full concatenation they sit `n0` places left of the range's digits, so subtracting `p[l] * 10^{n0}` removes precisely them, leaving the range's value mod $M$. The `sum_d` difference gives the digit sum - zeros add nothing, so summing all digits equals summing the non-zero ones - and that is exactly `sum`. The final product is reduced mod $M$; every intermediate needs 64-bit width since `x < 10^9+7` and `sd <= 9 * 10^5`.

## Complexity

- **Time:** $O(m + q)$ - one pass to build the tables, constant work per query.
- **Space:** $O(m)$ for the prefix arrays and the power table.

## Edge cases

- Range with no non-zero digits: `n0 = 0` leaves `p[r+1] == p[l]`, so `x = 0` and the answer is 0.
- Subtraction under the modulus: add `M` before taking `%`, as the Java reference does.
- All-zero string: every query answers 0.
- Single-character query `l == r`: the formula reduces to that digit, or 0.
- `x * sd` reaches about $9 \times 10^{14}$: 64-bit arithmetic is required (Java `long`, TypeScript `bigint`).