Repeatedly sum the digits of `num` until one digit remains, and return it. `num` can be as large as `2^31 - 1`, so the ordinary digit loop runs only a few times - the interesting part is the follow-up: do it in `O(1)` time. The naive trap is forgetting `num = 0`. The closed-form digital root `(num - 1) % 9 + 1` gives 9 for 0 in languages with a non-negative remainder and 0 in languages with a truncated one, so it is wrong either way without a guard.

## Approach

Use the digital-root identity.

1. If `num` is 0, return 0.
2. Otherwise return `(num - 1) % 9 + 1`.

```text
if num == 0:
    return 0
return (num - 1) % 9 + 1
```

The reason is a congruence. Every decimal number is congruent to its digit sum modulo 9, because $10 \equiv 1 \pmod 9$ and therefore $10^k \equiv 1$. Repeated digit sums never change the value modulo 9. The process ends at a single digit $d$. For `num > 0`, $d$ lies in $1..9$ (a positive number cannot end at 0, since only 0 has digit sum 0), and the only value in $1..9$ congruent to `num` modulo 9 is `(num - 1) % 9 + 1`. For `num = 0` the answer is 0 and the formula must be skipped.

## Complexity

- **Time:** `O(1)` - a subtraction, a modulo and an addition.
- **Space:** `O(1)`.

## Edge cases

- `num = 0`: returns 0; the guard is what the formula needs.
- Multiples of 9: 9, 18 and 99 all return 9.
- Single-digit input: returns the digit itself.
- `2^31 - 1 = 2147483647`: digit sum 46, then 10, then 1.
- Languages with a negative remainder operator are irrelevant here: `num` is non-negative and 0 is handled first.
