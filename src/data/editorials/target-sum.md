Assign `+` or `-` to every element of `nums` and count the expressions whose value is `target`. With `n <= 20`, enumerating all `2^n` sign choices is feasible, but the sum bound (`<= 1000`) points at a cleaner subset-sum formulation, and the naive trap is to run a subset-sum DP directly against a target that may be negative or larger than the total.

## The key observation

Let `P` be the sum of the plus numbers and `N` the sum of the minus numbers. Then `P + N = S = sum(nums)` and `P - N = target`, so subtracting gives `N = (S - target) / 2`. Every sign assignment corresponds to choosing exactly the numbers that get a minus sign, so the answer is the number of subsets of `nums` summing to `N`. If `S < target` or `S - target` is odd, no assignment works, since all `nums[i]` are non-negative.

## Approach

- Compute `S`; return 0 unless `S >= target` and `(S - target)` is even.
- Let `need = (S - target) // 2`.
- `f[i][j]` is the number of subsets of the first `i` numbers summing to `j`; `f[0][0] = 1`.
- For each number `x` and each `j <= need`: `f[i][j] = f[i-1][j] + (j >= x ? f[i-1][j-x] : 0)`.
- Return `f[n][need]`.

```text
S = sum(nums)
if S < target or (S - target) % 2 != 0: return 0
need = (S - target) // 2
f = (n+1) x (need+1) zeros
f[0][0] = 1
for i in 1..n:
    x = nums[i-1]
    for j in 0..need:
        f[i][j] = f[i-1][j]
        if j >= x: f[i][j] += f[i-1][j-x]
return f[n][need]
```

The algebra above is a bijection: from an expression take its minus subset, whose sum must be `need`; from any subset with that sum, put `-` on it and `+` on the rest, and the expression evaluates to `S - 2*need = target`. The DP counts subsets exactly: after processing `i` numbers, `f[i][j]` equals the number of subsets of the first `i` with sum `j`, since every such subset either omits `i` (first term) or includes it (second term), and the two cases are disjoint. By induction on `i`, `f[n][need]` is the number of valid subsets, hence of valid expressions. A zero contributes both ways, which the recurrence handles by adding the same count twice.

## Complexity

- **Time:** `O(n * need)` - one constant-time update per number and sum.
- **Space:** `O(n * need)` - the full table, with `need <= (S + |target|) / 2 <= 1000`; a rolling one-dimensional array would reduce this to `O(need)`, though the reference keeps the table.

## Edge cases

- `target > S`: 0.
- Parity mismatch, such as `S - target` odd: 0.
- `target = S`: the all-plus expression, with zeros doubling the count.
- `[0]` with `target = 0`: 2, because `+0` and `-0` both evaluate to 0.
- All zeros: `2^n`.
- Negative `target`: handled by `need = (S - target) / 2`, and the table returns 0 when `need` exceeds `S`.
