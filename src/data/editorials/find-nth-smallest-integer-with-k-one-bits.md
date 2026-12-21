You must return the `n`-th smallest positive integer whose binary representation has exactly `k` ones. The answer is guaranteed below $2^{50}$ and `n` can be as large as $2^{50}$, so enumerating candidate integers is hopeless - the count of `k`-bit numbers with `k` ones is a binomial coefficient, astronomically larger than any loop budget. The reference solution builds the answer bit by bit using Pascal's triangle.

## The key observation

If a bit position `i` is fixed and `k` ones still need to be placed among the `i` lower positions, there are exactly $C(i, k)$ ways to finish. That single count is the size of the "bit `i` is 0" branch at every level of the binary decision tree, which is precisely what lets you rank a target number without listing any numbers.

## Approach

1. Precompute $C(i, j)$ for $i \le 50$ with Pascal's recurrence.
2. Scan bit positions from 49 down to 0. At position `i`, if `n > C(i, k)` the target lies in the branch where bit `i` is 1: subtract `C(i, k)`, set the bit, and reduce `k`.
3. Stop as soon as `k` reaches 0; all remaining lower bits are 0.

```text
precompute C[i][j] for i, j <= 50          # Pascal's triangle
ans = 0
for i from 49 down to 0:
    if n > C[i][k]:
        n -= C[i][k]                       # skip the zero-bit branch
        ans |= 1 << i
        k -= 1
        if k == 0: break                   # minimal completion: zeros below
return ans
```

The invariant is that at each step `ans` is the fixed common prefix of all remaining candidates and `n` is the target's rank within the current subtree. The zero-bit branch at position `i` contains exactly `C(i, k)` numbers - choose where the remaining `k` ones go among the `i` lower positions. When `n` exceeds that count the target must be in the one-bit branch, whose size is `C(i, k-1)`; subtracting re-ranks `n` inside it. The guarantee that the answer is below $2^{50}$ means `n <= C(50, k)`, so a valid branch always exists, and breaking at `k = 0` is safe because the smallest completion of a full prefix is all zeros. All arithmetic is 64-bit: $C(50, 25) \approx 1.3 \times 10^{14}$ and `n` up to $2^{50}$ both fit, but 32-bit would not.

## Complexity

- **Time:** $O(50)$ per query after an $O(50^2)$ precomputation - effectively constant.
- **Space:** $O(50^2)$ for the binomial table.

## Edge cases

- `k = 1`: the answer is a power of two; the `n`-th is $2^{n-1}$ (example: `n = 3` gives 4).
- `n = 1`: the smallest integer with `k` ones is $2^k - 1$ (example: `k = 2` gives 3).
- `k = 50`: forced answer $2^{50} - 1$, still under the $2^{50}$ bound.
- Answers near $2^{50}$: require 64-bit integers throughout.