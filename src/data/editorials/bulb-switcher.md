`n` bulbs start off and round `i` toggles every bulb whose index is a multiple of `i`. After all `n` rounds, bulb `j` has been toggled once for each divisor of `j`, so it is on exactly when `j` has an odd number of divisors. Simulating the toggles costs `O(n log n)` and `n` can be $10^9$ - the trap is writing the simulation at all, or worse, an `O(n sqrt n)` divisor scan per bulb.

## The key observation

Divisors of `j` come in pairs `(d, j/d)` with `d < j/d`. A pair contributes two toggles, so the parity flips only when a divisor is its own partner: `d = j/d`, i.e. `j = d^2`. Hence bulb `j` ends on iff `j` is a perfect square, and the answer is the number of perfect squares in `[1, n]`, which is `floor(sqrt(n))`.

## Approach

The reference is one line: `return int(sqrt(n))` (`(int) Math.sqrt(n)` in Java). The squares `1^2, 2^2, ..., floor(sqrt(n))^2` are exactly the bulbs left on, each contributes one, and `floor(sqrt(n))` counts them.

```text
return floor(sqrt(n))
```

Bulb `j` is toggled exactly `tau(j)` times, where `tau(j)` is the divisor count. The involution `d -> j/d` pairs all divisors except fixed points of the form `sqrt(j)`, which exist iff `j` is a square. Thus `tau(j)` is odd iff `j` is a square, an odd toggle count leaves an initially-off bulb on, and the number of squares up to `n` is `floor(sqrt(n))`.

## Complexity

- **Time:** `O(1)` - a single square root, independent of `n`. Simulation would be `O(n log n)` or worse.
- **Space:** `O(1)`.

## Edge cases

- `n = 0`: no bulbs, `sqrt(0) = 0`.
- `n = 1`: bulb 1 is toggled once and stays on.
- Perfect-square boundaries: `n = 9` gives `3` (bulbs 1, 4, 9) and `n = 10` also gives `3`.
- Very large `n` (up to $10^9$): the result fits easily; if a language's `sqrt` worries you, use an integer square root to avoid floating-point rounding at the boundary.
