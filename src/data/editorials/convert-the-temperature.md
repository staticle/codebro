You are given a non-negative Celsius temperature as a float, rounded to two decimals, and must return `[kelvin, fahrenheit]`. The constraints are tiny (`0 <= celsius <= 1000`) and the judge accepts any answer within `10^-5` of the exact value. The trap here is not speed - there is nothing to search - but precision and ordering: rounding the results to two decimals, swapping the two entries, or using integer arithmetic can all push the answer outside the tolerance.

## Approach

- Apply the two conversion formulas directly: `kelvin = celsius + 273.15` and `fahrenheit = celsius * 1.8 + 32`.
- Return them in that order as a two-element list.
- Keep the values as floating point and do not round.

```text
kelvin = celsius + 273.15
fahrenheit = celsius * 1.8 + 32
return [kelvin, fahrenheit]
```

The correctness is immediate from the definitions: the problem states `Kelvin = Celsius + 273.15` and `Fahrenheit = Celsius * 1.80 + 32.00`, and the code evaluates exactly those affine expressions. Double precision represents each result with a relative error around `10^-16`, so for values up to about 2000 the absolute error is far below the accepted `10^-5` and no rounding is needed. Rounding would actually hurt: `122.11` Celsius is `251.798` Fahrenheit, and truncating to two decimals moves the answer by `0.002`, two hundred times the tolerance. The two conversions are independent, so there is no state or iteration to get wrong.

## Complexity

- **Time:** `O(1)` - two arithmetic operations.
- **Space:** `O(1)` - the returned pair of doubles.

## Edge cases

- `celsius = 0`: `[273.15, 32.0]`.
- `celsius = 1000`: `[1273.15, 1832.0]`.
- Order matters: Kelvin is index `0`, Fahrenheit index `1`.
- Inputs like `36.50` are not exactly representable in binary floating point, but the representation error is around `10^-15`, well inside tolerance.
- Do not round to two decimals: `122.11` would lose the `.798` part of Fahrenheit.
- The lower bound `0` is inclusive; no negative-temperature handling is required.
