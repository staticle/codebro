Four digits must be split into two integers, all digits used, leading zeros allowed, and the sum of the two integers minimized. With only four digits, brute-forcing every split and ordering is feasible, but the structure gives a direct formula. Each digit contributes `digit * place`, where its place is `1`, `10`, `100`, ... depending on where it lands, so the problem is really about assigning the four digits to place values.

## Approach

Extract the four digits, sort them ascending as `d0 <= d1 <= d2 <= d3`, and return `10 * (d0 + d1) + d2 + d3`. In other words, put the two smallest digits in the tens positions of the two numbers and the two largest in the ones positions. For `2932` the digits are `2, 2, 3, 9`, giving `10 * (2 + 2) + 3 + 9 = 52`, realized by `23 + 29`. For `4009` the digits are `0, 0, 4, 9`, giving `4 + 9 = 13`, realized by `4 + 9` (or `04 + 09`).

```text
digits = []
while num > 0:
    digits.append(num % 10)
    num //= 10
sort(digits)
return 10 * (digits[0] + digits[1]) + digits[2] + digits[3]
```

Why this is optimal: across the two numbers there are four digits, and the available place values are two of each power (one per number) at `1, 10, 100, ...`. The four cheapest places are `10, 10, 1, 1`; if any digit sat at a place more expensive than an unoccupied cheaper place, swapping the two would strictly reduce the sum, so an optimal arrangement uses exactly those four places. For a fixed multiset of places, the rearrangement inequality says the largest digits belong to the smallest places - sort the digits and pair the two smallest with the two `10`s, the two largest with the two `1`s. That is precisely the formula. A zero digit in a tens place simply makes a one-digit number, which is allowed.

## Complexity

- **Time:** `O(1)` - exactly four digits are extracted and sorted.
- **Space:** `O(1)` - a four-element array.

## Edge cases

- Repeated digits `1111`: `10 * (1 + 1) + 1 + 1 = 22`, realized by `11 + 11`.
- Zeros `4009`: `13`, since `0` digits are harmless in the tens places.
- `1000`: digits `0, 0, 0, 1` give `1`, realized by `1 + 0`.
- Digits already sorted or reversed: the sort makes the input order irrelevant.
- `9999`: `198`, realized by `99 + 99`.
