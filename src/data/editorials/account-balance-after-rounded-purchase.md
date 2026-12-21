Start with 100 dollars, round the purchase to the nearest multiple of 10 with halves rounding up, and subtract. The purchase is between 0 and 100, so there are only 11 candidate multiples - constant work. The naive trap is a language's `round`: Python's is half-to-even (`round(2.5) == 2`), and floating-point `round(p / 10) * 10` can land on the wrong side of a tie, while JavaScript's `Math.round` happens to round halves up. Integer arithmetic avoids the question entirely.

## Approach

The reference scans the multiples `y = 100, 90, ..., 0` and keeps the one with the smallest `|y - purchaseAmount|`, updating only on a strict improvement (`t < diff`). Because the scan runs downward, the first `y` to reach a given distance is the larger one, so a tie keeps the larger multiple - exactly "5 rounds up". It then returns `100 - y`.

An equivalent closed form is `(purchaseAmount + 5) / 10 * 10` with integer division; no clamp is needed because a purchase of at most 100 never rounds above 100. The scan is what the reference uses, and it makes the tie rule explicit.

```text
diff = 100
best = 0
for y in 100, 90, ..., 0:
    t = abs(y - purchaseAmount)
    if t < diff:
        diff = t
        best = y
return 100 - best
```

The loop visits every multiple of 10 in `[0, 100]`, which includes the nearest one for any purchase in that range. Strict `<` combined with descending order means `best` has the smallest distance and, among equals, the largest multiple - the half-up rounded amount. The final subtraction is the definition of the remaining balance.

## Complexity

- **Time:** `O(1)` - 11 iterations regardless of input.
- **Space:** `O(1)` - two counters.

## Edge cases

- `purchaseAmount = 0` - rounds to 0, balance 100.
- `purchaseAmount = 4` - rounds to 0, balance 100.
- `purchaseAmount = 5` - a tie rounds up to 10, balance 90.
- `purchaseAmount = 9` - rounds to 10, balance 90.
- `purchaseAmount = 10` - exact multiple, balance 90.
- `purchaseAmount = 15` - rounds to 20, balance 80.
- `purchaseAmount = 95` - rounds to 100, balance 0.
- `purchaseAmount = 100` - balance 0.
- Every tie (5, 15, ..., 95) rounds up, never down.
