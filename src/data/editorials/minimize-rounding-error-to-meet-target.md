Each price is a decimal string with exactly three decimal places, and each must be rounded either down (floor) or up (ceil) so that the rounded integers sum to `target`. Among all such choices, return the smallest total absolute rounding error, formatted to three decimals, or `"-1"` when no choice reaches `target`.

The trap is treating this as a search over all \(2^n\) floor/ceil combinations. Most prices are not adjustable at all: when the fractional part is zero, floor and ceil are the same integer.

## The key observation

The minimum possible sum is the sum of all floors, `mi`. Each price with a nonzero fraction can raise the sum by at most one by being ceiled. So a rounded sum exists for exactly the targets in the interval `[mi, mi + f]`, where `f` is the number of fractional prices - integer prices cannot move at all.

## Approach

1. Parse each price. Add its integer part to `mi` and, if the fractional part is nonzero, collect that fraction.
2. If `target` lies outside `[mi, mi + f]`, return `"-1"`.
3. Otherwise exactly `d = target - mi` prices must be ceiled.
4. Flooring everything gives error equal to the sum of the fractions (integers contribute nothing). Ceiling a price with fraction \(x\) changes its error from \(x\) to \(1 - x\), a change of \(1 - 2x\).
5. To minimize the total, sort the fractions descending and ceil the `d` largest - they have the smallest (most negative) change.
6. The resulting error is `d - sum(first d) + sum(rest)`, printed with three decimals.

```text
mi = 0
fracs = []
for p in prices:
    x = value of p
    mi += floor(x)
    if x - floor(x) > 0:
        fracs.push(x - floor(x))

if target < mi or target > mi + len(fracs):
    return "-1"

d = target - mi
sort fracs descending
error = d - sum(fracs[0..d-1]) + sum(fracs[d..])
return error formatted with 3 decimals
```

Every rounding choice is a floor/ceil decision per price, and integers have only one option, so the rounded sum equals `mi` plus the number of ceiled fractional prices. The interval test therefore characterises feasibility, and any feasible target needs exactly `d` ceils. Given `d`, the choices are independent per price. If \(x_1 > x_2\) but \(x_2\) is ceiled while \(x_1\) is floored, swapping the two changes the error by \(2(x_1 - x_2) > 0\), so the swap strictly improves. Repeating this exchange leaves the `d` largest fractions ceiled, which is exactly what the sort and the error formula compute.

## Complexity

- **Time:** \(O(n \log n)\) - parsing is linear and the only superlinear step is sorting the at most \(n\) fractions.
- **Space:** \(O(n)\) for the fractions list.

## Edge cases

- Target below the floor sum or above the all-ceil sum: `"-1"`.
- All prices are integers: only `target == mi` is possible, with error `"0.000"`.
- `d = 0`: everything is floored and the error is the sum of the fractions.
- `d = f`: everything is ceiled and the error is `f` minus the sum of the fractions.
- A single price: the target must equal its floor or ceiling.
- Fractional parts can tie, in which case any of the tied prices can be ceiled.
