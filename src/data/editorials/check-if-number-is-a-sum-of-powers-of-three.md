Can `n` be written as a sum of distinct powers of 3, each power used at most once? With `n` up to `10^7` there are only 15 powers to consider, so even a subset search is small - but the structure makes it unnecessary. The trap is greedy subtraction: for `n = 21`, taking the largest power `9` leaves `12`, which again suggests `9`, and a careless greedy would use `9` twice; the representation is legal only if no power repeats.

## The key observation

Any multiset of powers of 3 has a base-3 value obtained by carrying: three copies of `3^k` become one `3^(k+1)`. If every power is used at most once, the base-3 digits of the sum are exactly the counts, so all digits are 0 or 1. Conversely, base-3 expansion is unique, so if every digit is 0 or 1 the expansion itself is the required sum. A digit 2 means the number needs two copies of that power, which no distinct selection can provide.

## Approach

Read the base-3 digits from least significant upward: while `n > 0`, if `n % 3 == 2` return false; otherwise divide `n` by 3 and continue. If the loop empties `n`, every digit was 0 or 1 and the answer is true.

```text
while n > 0:
    if n % 3 == 2: return false
    n = n // 3
return true
```

The loop inspects each digit of `n`'s base-3 expansion exactly once (the remainder) and discards it with integer division. It returns false if and only if some digit is 2, and true if and only if all digits are 0 or 1 - which, by the observation, is exactly the condition for being a sum of distinct powers of 3. Uniqueness of the base-3 expansion guarantees that no other representation exists when a digit is 2.

## Complexity

- **Time:** `O(log_3 n)` - at most 15 iterations for `n <= 10^7`.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: digit 1, true (`3^0`).
- `n = 2`: digit 2, false.
- `n = 3`: digits `10`, true.
- `n = 4 = 3 + 1`: digits `11`, true.
- `n = 21 = 210` in base 3: false, exactly the greedy trap above.
- `n = 9`: true; powers already present are never a problem because their digit is 1.
