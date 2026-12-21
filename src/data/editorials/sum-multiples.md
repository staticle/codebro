Sum every integer in `[1, n]` divisible by 3, 5 or 7, for `n <= 1000`. The two classic mistakes are counting the multiples instead of adding them, and summing the three arithmetic progressions directly, which double-counts numbers like 15, 21, 35 and 105. Inclusion-exclusion fixes that but is easy to get wrong; at this bound the honest loop is simpler and just as fast.

## Approach

Iterate `x` from 1 to `n` and add it when at least one of the three divisibility tests holds. The `or` is exactly membership in the union, so a number divisible by several of them is still added once.

```text
ans = 0
for x in 1 .. n:
    if x % 3 == 0 or x % 5 == 0 or x % 7 == 0:
        ans += x
return ans
```

The loop visits every integer in the range exactly once, and the condition is true precisely for the numbers the problem asks for. Because a single `if` guards a single addition, each qualifying number contributes exactly its own value regardless of how many of 3, 5 and 7 divide it - the source of the double-counting error disappears by construction. The running sum therefore ends as the required total. (For comparison, the closed form is $S_3 + S_5 + S_7 - S_{15} - S_{21} - S_{35} + S_{105}$, where $S_d$ sums the multiples of $d$ up to `n`; the loop computes the same value without case analysis.)

## Complexity

- **Time:** `O(n)` - at most 1000 iterations.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: nothing qualifies, returns `0`.
- `n = 3`: returns `3`.
- `n = 7`: `3 + 5 + 6 + 7 = 21`.
- `n = 10`: `40`.
- Multiples of several divisors (15, 21, 35, 105) are added exactly once because of the `or`.
- The maximum total is a few hundred thousand, far inside a 32-bit integer.
