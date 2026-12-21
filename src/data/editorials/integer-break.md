Split `n` into at least two positive integers and maximize their product. `n` is at most 58, so even a partition enumeration would be borderline, while a quadratic DP is trivially fast. The naive trap is assuming the factors should be as large as possible, or splitting into equal halves: for `n = 10` the best split is 3 + 3 + 4 = 36, not 5 + 5 = 25. The "at least two parts" rule also matters at the small end: for `n = 2` the only split is 1 + 1 = 1, even though keeping 2 whole would be larger.

## Approach

Let `f[i]` be the maximum product obtainable by splitting `i` into at least two positive parts. Pick the first part `j` with `1 <= j < i`. The remainder `i - j` is either kept as one part, contributing `(i - j) * j`, or split further, contributing `f[i - j] * j`. Take the best over all `j` and both choices for the remainder.

```text
f[1] = 1
for i = 2..n:
    f[i] = 1
    for j = 1..i-1:
        f[i] = max(f[i], f[i-j] * j, (i-j) * j)
return f[n]
```

The reference implementations differ only in initialization: Python fills the table with 1s, C++ sets `f[1] = 1` and leaves the rest zero. Both are equivalent because the inner loop always reaches `j = i - 1`, which contributes `(i - 1)` at minimum, so a zero entry is overwritten on the first iteration.

The table satisfies a precise claim: `f[i]` is the maximum product over every partition of `i` into at least two parts. Any such partition has a first part `j` and a remainder summing to `i - j`, which is either a single part or itself a partition into at least two parts. By induction the best remainder is `max(i - j, f[i - j])`, and the loop considers exactly that, so no partition is missed. Every candidate the loop considers is also a genuine partition of `i`, so nothing invalid is counted.

## Complexity

- **Time:** `O(n^2)` for the double loop; with `n <= 58` that is under 1,700 iterations.
- **Space:** `O(n)` for the table.

## Edge cases

- `n = 2`: only 1 + 1, returns 1.
- `n = 3`: 1 + 2 = 2 beats 1 + 1 + 1 = 1.
- `n = 4`: 2 + 2 = 4; the DP also weighs `f[2] * 2` and `3 * 1`.
- `n = 5`: 2 + 3 = 6.
- Larger `n`: the three-heavy structure emerges from the DP without being special-cased.
