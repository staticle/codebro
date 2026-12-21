A test has `n` types of questions; type `i` offers `count_i` indistinguishable questions worth `marks_i` points each. Count the ways to score exactly `target`, modulo $10^9+7$. The constraint that matters is `target <= 1000`: scores beyond the target can be discarded, so the state space stays small even though `count_i * marks_i` can reach 2500 and the raw number of question multisets is astronomical. The naive trap is enumerating how many questions of each type are solved - the product of the `count_i + 1` choices explodes - or, at the other extreme, running an unbounded-knapsack loop that ignores `count_i` and happily solves seven questions of a type that only has six.

## Approach

Dynamic programming over types, one type at a time:

- `f[i][j]` = number of ways to earn exactly `j` points using only the first `i` types.
- `f[0][0] = 1`, everything else 0.
- For type `i` with `(count, marks)`, choose `k` questions of it, `0 <= k <= count` with `k * marks <= j`, and add `f[i-1][j - k*marks]`.

```text
f[0][0] = 1
for i = 1..n:
    (count, marks) = types[i-1]
    for j = 0..target:
        for k = 0..min(count, j / marks):
            f[i][j] = (f[i][j] + f[i-1][j - k * marks]) mod (10^9 + 7)
return f[n][target]
```

The invariant after processing the first `i` types is that `f[i][j]` counts exactly the multisets of solved questions drawn from those types whose points sum to `j`. Each multiset has a unique count `k` of type `i`, and the rest is a multiset of the first `i-1` types counted by `f[i-1][j-k*marks]`, so the inner sum counts every multiset exactly once - no more, no less. The base case holds trivially, and `f[n][target]` is the count of all valid ways.

## Complexity

- **Time:** `O(n * target * max(count))` - at most `50 * 1000 * 50 = 2.5 * 10^6` inner iterations.
- **Space:** `O(n * target)` for the table; a rolling one-dimensional array reduces it to `O(target)` because row `i` only reads row `i-1`.

## Edge cases

- `target` smaller than every `marks`: only `k = 0` survives, so the answer is 0.
- A type with `marks > target` never contributes a question.
- `count` larger than `target / marks`: the `k` loop is capped by the target, not by `count`.
- Several types with the same `marks`: they are distinct types with separate `k` choices, and the DP counts them separately, as it should.
- All questions together worth less than `target`: `f[n][target]` stays 0.
- Overflow: values are reduced modulo $10^9+7$ at every addition, so a 64-bit accumulator is ample.
