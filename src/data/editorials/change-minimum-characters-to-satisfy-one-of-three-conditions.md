Two lowercase strings `a` and `b` are given, and one operation changes any character to any lowercase letter. We need the cheapest way to satisfy at least one of: every letter of `a` below every letter of `b`, every letter of `b` below every letter of `a`, or both strings monochromatic. Lengths reach `10^5`, so only the 26-letter frequency tables matter; the trap is searching over assignments or editing the strings directly, when each condition is pinned down by a single boundary letter.

## Approach

Count the letters of both strings, then evaluate the three conditions:

- Monochromatic: if letter `i` survives in both strings, every other character must change, costing `(m - cnt1[i]) + (n - cnt2[i])`. Minimizing is maximizing `cnt1[i] + cnt2[i]`.
- `a` below `b`: choose a boundary `i` with `1 <= i <= 25`, require letters of `a` to be `< i` and letters of `b` to be `>= i`, and pay `sum(cnt1[i:]) + sum(cnt2[:i])`. Try every boundary.
- `b` below `a`: the same helper with the strings swapped.

The answer is the minimum over the three.

```text
cnt1 = counts(a); cnt2 = counts(b)
ans = m + n
for i in 0..25:
    ans = min(ans, m + n - cnt1[i] - cnt2[i])

f(cnt1, cnt2):
    for i in 1..25:
        ans = min(ans, sum(cnt1[i:]) + sum(cnt2[:i]))

f(cnt1, cnt2)
f(cnt2, cnt1)
return ans
```

Suppose a final assignment satisfies "`a` below `b`". Let `i` be one more than the largest final letter of `a`; since every final letter of `a` is smaller than every final letter of `b`, `1 <= i <= 25`. All final letters of `a` are below `i` and all final letters of `b` are at least `i`, so every original character on the wrong side of `i` must have been changed - the formula for that `i` is a lower bound on the cost. Conversely, changing exactly those characters realizes the boundary, so the minimum over boundaries is exact. The same argument with a common final letter `i` handles the monochromatic condition, and taking the minimum over the three conditions is exact because satisfying one of them is the goal.

## Complexity

- **Time:** `O(m + n + 26^2)` - counting is linear and the boundary scan is a constant 26 by 26.
- **Space:** `O(26)` for the two frequency arrays.

## Edge cases

- Already satisfying a condition: 0 operations, e.g. `a = "a"`, `b = "z"`.
- Both strings already one letter: the monochromatic term is 0.
- Boundaries 0 and 26 are excluded on purpose - `b`'s letters cannot all be `>= 26` and `a`'s cannot all be `< 0`, so they can never satisfy the strict order.
- All 26 letters present: the monochromatic cost is `m + n - max(cnt1[i] + cnt2[i])`.
- Equal strings that are not monochromatic, e.g. `"ab"` and `"ab"`: neither order works, so the monochromatic cost (2) wins.
