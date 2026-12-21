All `n!` permutations of `1..n` in lexicographic order, return the `k`-th. Generating permutations until the counter reaches `k` is the naive trap: `n!` can be 362880 here, and with `k` near the end that is a lot of wasted work - the problem's point is to jump straight to the answer. The right mental model is a book: the permutations are grouped into `n` chapters by first digit, each chapter has `(n-1)!` pages, and `k` tells you which chapter and which page inside it.

## The key observation

With `r` digits still unused, fixing the smallest unused digit as the next position leaves exactly `(r-1)!` permutations for the rest. So the unused digits, in increasing order, split the remaining sequence into consecutive blocks of that size. To find the `k`-th (1-based) permutation, compare `k` with the block size:

- If `k` is larger, the answer is not in this block: subtract the block size and move to the next unused digit.
- Otherwise the answer starts with this digit; keep `k` and recurse on the remaining digits.

## Approach

The reference repeats that block search position by position, using a `visited` array to know which digits remain:

- For position `i` (0-based), the block size is `fact = (n - i - 1)!`, computed by a small loop.
- Scan digits `1..n`; skip used ones. For each unused digit `d`, either `k > fact` (skip the block: `k -= fact`) or `d` is the answer for this position (append it, mark it used, stop scanning).
- After `n` positions, join the chosen digits.

```text
ans = []
used = array of n+1 false values

for i in 0 .. n-1:
    fact = (n - i - 1)!
    for d in 1 .. n:
        if used[d]:
            continue
        if k > fact:
            k -= fact
        else:
            ans.append(d)
            used[d] = true
            break

return join(ans as strings)
```

`k` stays 1-based: after subtracting whole blocks, `k` is the rank within the current block, and when `k <= fact` the current digit is correct. At the last position `fact = 0! = 1`, so the single remaining digit is taken.

Invariant before handling position `i`: `k` is the rank, among all permutations of the remaining digits in lexicographic order, of the suffix still to be built. Each block corresponds to one choice of next digit and has exactly `fact` permutations; subtracting a block removes precisely those permutations that come before it, and choosing the digit when `k <= fact` keeps the rank correct for the suffix. Induction from `i = 0` (where `k` is the global rank) down to `i = n` (where one permutation remains) proves the construction returns the `k`-th permutation.

## Complexity

- **Time:** `O(n^2)` - `n` positions, each computing a factorial in `O(n)` and scanning up to `n` digits. With precomputed factorials and an order-statistic structure it could be `O(n log n)`, unnecessary for `n <= 9`.
- **Space:** `O(n)` for `used` and the answer.

## Edge cases

- `n = 1, k = 1`: returns `"1"`.
- `k = 1`: always the ascending permutation `"123...n"`.
- `k = n!`: the descending permutation.
- `k` exactly equal to a block size: `k > fact` is false, so the first digit of that block is chosen, then the remainder resolves to the last permutation inside it.
- `n = 4, k = 9`: `fact = 6`, digit `1` is skipped (`k = 3`), digit `2` is chosen, and the suffix resolves to `"314"`.
