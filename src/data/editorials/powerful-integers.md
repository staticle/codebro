Return every integer of the form `x^i + y^j` (`i, j >= 0`) that is at most `bound`, with each value once. The naive traps are real here: `x` or `y` may be `1`, so "keep multiplying" never terminates, and different exponent pairs can produce the same sum, so a plain list would contain duplicates. The reference collects into a set and breaks out of each loop when its base is `1`.

## Approach

Enumerate powers of `x` in the outer loop and powers of `y` in the inner one:

- Start with `a = 1` (`x^0`); while `a <= bound`, run the inner loop, then multiply `a` by `x`. If `x == 1`, stop after the first round.
- Inside, start with `b = 1` (`y^0`); while `a + b <= bound`, insert `a + b` into the set, then multiply `b` by `y`. If `y == 1`, stop after the first round.
- Return the set as a list.

The `a + b <= bound` condition is the only bound check needed: both terms are positive, so every later power in either loop is larger.

```text
ans = empty set
a = 1
while a <= bound:
    b = 1
    while a + b <= bound:
        ans.add(a + b)
        b *= y
        if y == 1:
            break
    a *= x
    if x == 1:
        break
return list(ans)
```

Every pair `(i, j)` with `x^i + y^j <= bound` is visited: `a` takes each `x^i` while it is at most `bound`, and for that `a`, `b` takes each `y^j` while the sum stays within `bound`. Once a term exceeds the budget, all later powers with the same base are at least as large (the bases are at least 1), so no valid pair is missed. The `== 1` breaks only stop the infinite repetition of the same power; the single iteration already added the only possible sum for that base. The set removes duplicate sums, so each powerful integer appears once.

## Complexity

- **Time:** `O(P * Q)` where `P = 1 + floor(log_x bound)` and `Q = 1 + floor(log_y bound)`, each at most about 21 for `bound = 10^6`; bases of `1` collapse to a single iteration.
- **Space:** `O(P * Q)` for the set of distinct sums, also small.

## Edge cases

- `x = 1` or `y = 1`: the corresponding break prevents an infinite loop; the powers are all `1`.
- `x = y`: many pairs give the same sum, e.g. `2 + 2`, and the set keeps one copy.
- `bound = 0`: `a = 1 > 0`, so the result is empty.
- `bound` smaller than `1 + 1`: the inner loop adds nothing.
- Large bases (`x = 100`): powers are `1, 100, 10000, ...`, so the loops are short.
- `bound = 10^6`: still at most a few hundred pairs, no overflow with 32-bit `int` (the next power after the bound is at most `10^8`).
