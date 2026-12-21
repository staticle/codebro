Count the distinct permutations of the digit string `num` whose digits on even positions sum to the same value as the digits on odd positions, modulo `10^9 + 7`. With `num.length` up to 80, enumerating permutations - up to 80! arrangements - is hopeless; the trap is counting arrangements instead of distinct strings, or forgetting that equal digits make permutations collide.

## The key observation

The total digit sum `S` must be even, and each side must sum to `S / 2`. The positions split into two groups of `floor(n/2)` and `ceil(n/2)` slots, and the only thing that matters is how many copies of each digit go into each group. That turns the problem into distributing digit counts, weighted by binomial choices of positions.

## Approach

Count each digit `0..9` in `cnt`, and precompute binomial coefficients with Pascal's triangle. Then memoize

`dfs(i, need, a, b)`

= the number of ways to place digits `i..9` when the first group still has `a` free slots, the second group has `b` free slots, and both groups still need digit sum `need` (both targets are `S / 2`, so one shared value suffices).

For digit `i`, try `l` copies in the first group (`0 <= l <= min(cnt[i], a)`) and `r = cnt[i] - l` in the second, requiring `r <= b` and `l * i <= need`. Choosing positions contributes `C(a, l) * C(b, r)`, and the rest recurses with `need - l*i`, `a - l`, `b - r`. Success at `i == 10` means `need == 0` and both groups full. Prune when `a == 0` but `need > 0`.

```text
cnt = frequency of each digit
S = sum of digits
if S is odd: return 0
comb = Pascal triangle up to n

dfs(i, need, a, b):
    if i == 10:
        return 1 if need == 0 and a == 0 and b == 0 else 0
    if a == 0 and need > 0:
        return 0
    ans = 0
    for l in 0..min(cnt[i], a):
        r = cnt[i] - l
        if r <= b and l * i <= need:
            ans += comb[a][l] * comb[b][r] * dfs(i+1, need - l*i, a - l, b - r)
    return ans

return dfs(0, S/2, n//2, (n+1)//2)
```

The invariant: `dfs` counts exactly the placements of the remaining digit multiset into the remaining slots that complete both groups to sum `S / 2`. Every distinct permutation corresponds to exactly one sequence of choices - for each digit, which positions of each group hold it - so nothing is double counted, and the binomial factors count the distinguishable position choices among identical digits. The base case only accepts a fully placed, fully summed arrangement.

## Complexity

- **Time:** `O(10 * S * A * B * 10)` for states times transitions, with `A = floor(n/2)`, `B = ceil(n/2)` and `S` the digit sum - roughly 6 million states at `n = 80`.
- **Space:** `O(S * A * B)` memo entries plus the `O(n^2)` binomial table.

## Edge cases

- Odd digit sum: zero balanced permutations.
- `"11"`: one permutation, balanced, answer 1.
- Digits including zeros: permutations may start with `0` and still count - these are string permutations, not integers.
- Many equal digits: choosing `l` of `cnt[i]` copies covers every collision.
- All digits equal with odd `n`: unbalanced unless the digit is `0`.
