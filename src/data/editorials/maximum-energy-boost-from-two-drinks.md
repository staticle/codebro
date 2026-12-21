Two drinks give `energyDrinkA[i]` or `energyDrinkB[i]` in hour `i`. You drink one per hour, but switching drinks costs the hour of the switch - no boost that hour. Maximize the total over `n` hours, starting with either drink. With `n` up to `10^5`, enumerating switch points (or all `2^n` drink choices) is hopeless; the decision structure is local, which points at dynamic programming over the two possible current drinks.

## The key observation

Only the drink of the current streak matters, not the whole history: if hour `i` is spent on A, it is either a continuation after A at `i-1`, or the first A hour after a switch from B - and a switch consumes the hour, so it earns nothing. The same holds symmetrically for B. So two states per hour suffice, and the best value for each state dominates any worse value with the same state.

## Approach

Let `fA` be the best total after the processed prefix when the schedule is committed to A after the last hour, and `fB` likewise for B. Continuing earns the hour's boost (`fA + energyDrinkA[i]`); switching earns nothing this hour but flips commitment (`fB`). Thus `newA = max(fA + energyDrinkA[i], fB)` and `newB = max(fB + energyDrinkB[i], fA)`, initialized with the first hour's boosts. The answer is `max(fA, fB)`.

```text
fA = energyDrinkA[0]
fB = energyDrinkB[0]
for i in 1..n-1:
    newA = max(fA + energyDrinkA[i], fB)
    newB = max(fB + energyDrinkB[i], fA)
    fA = newA
    fB = newB
return max(fA, fB)
```

Induct on `i`. Assume `fA` and `fB` are optimal for hours `0..i-1` under the state definition. A schedule for hours `0..i` ending committed to A either drank A at hour `i` - best done after an optimal A-state prefix - or cleansed at hour `i` after a B-state prefix. The recurrence takes the better of both, and each candidate is a realizable schedule, so `fA` is exactly the optimum for that state; the same argument applies to `fB`. Every valid schedule ends in one of the two states, so the answer is the better final value.

## Complexity

- **Time:** `O(n)` - one pass, constant work per hour.
- **Space:** `O(1)` with rolling variables (`O(n)` if the full table is kept).

## Edge cases

- Staying with one drink: covered by the continuation term.
- Switching at the last hour wastes it; the recurrence never prefers it because it gains nothing.
- Totals can exceed 32 bits: `n * max energy = 10^5 * 10^5 = 10^10`, which is why the Java reference returns `long`, Go and Rust use 64-bit integers, and C uses `long long`.
- `n = 3` is the stated minimum, but the recurrence also works for `n = 1`.
- Equal arrays: switching is pointless and the answer is the sum along one drink.
- `A = [4,1,1]`, `B = [1,1,3]`: switch after hour 0, lose hour 1, gain 3 at hour 2 - total 7.
