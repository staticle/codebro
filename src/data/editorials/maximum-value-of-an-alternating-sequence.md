You need the maximum value any element can take in a length-`n` sequence starting at `s` that alternates strictly (up/down) with every adjacent gap at most `m`. With `n` up to `10^9` you cannot build or search sequences; the answer must be a closed form. The naive trap is dynamic programming over positions, which is hopeless at this scale, and simulating "zigzag as far as `m` allows" without noticing that the descent step has a floor of exactly `1` because the alternation is strict.

## The key observation

The best you can do is zigzag: climb by the full `m`, then drop by the smallest amount the strict inequality allows, `1`. Each two-step cycle therefore nets `m - 1`, and with `n - 1 >= 1` steps available (for `n >= 2`) the peak lands at value `s + (n // 2) * (m - 1) + 1`. The `+ 1` appears because the last rise before the peak is not followed by a descent when the peak sits at the final index.

## Approach

1. If `n == 1`, the only sequence is `[s]`, so the answer is `s`.
2. Otherwise return `s + (n // 2) * (m - 1) + 1`.

```text
if n == 1:
    return s
return s + (n // 2) * (m - 1) + 1
```

For the upper bound: consider any valid sequence and its maximum element at index `i`. Traveling from index `0` to `i`, every upward step adds at most `m` and every downward step subtracts at least `1` (strict alternation forbids flat steps), and at most `ceil(i / 2)` steps go up while at least `floor(i / 2)` go down before reaching a peak - so no element can exceed `s + ceil(i / 2) * m - floor(i / 2)`, which for the largest useful `i` simplifies to the formula. The zigzag `s, s + m, s + 1, s + 1 + m, s + 2, ...` attains it: rises are exactly `m` (within the `|diff| <= m` budget), falls are exactly `1` (strict and minimal), and the pattern alternates by construction.

## Complexity

- **Time:** `O(1)`.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: the formula would give `s + 1`, so the single-element case must be special-cased to `s`.
- `m = 1`: zigzag is `s, s + 1, s, ...`; the formula gives `s + 1`, which is correct since rises of `1` and drops of `1` are both legal.
- Large `n` and `m`: the product `n // 2 * (m - 1)` reaches about `5 * 10^13`, which fits a signed 64-bit integer; use wide integers in languages where the intermediate would overflow.
- `n = 2`: the answer is simply `s + m`, matching the formula.