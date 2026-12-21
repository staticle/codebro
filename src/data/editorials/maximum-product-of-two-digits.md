Given a positive integer `n`, return the maximum product of two of its digits, where the same digit may be used twice only if it appears at least twice. With `n <= 10^9` there are at most ten digits, so almost anything works; the real traps are picking the maximum digit twice when it occurs once, and sorting the digits when a single pass suffices.

## Approach

Keep the two largest digits seen so far, `a >= b`. For each digit `x` (extracted with `divmod` or `% 10`): if `x > a`, shift `a` down into `b` and put `x` in `a`; otherwise if `x > b`, put `x` in `b`. Start both at 0 so a lone nonzero digit still leaves a valid pair. At the end `a * b` is the answer.

```text
a = b = 0
while n > 0:
    n, x = divmod(n, 10)
    if x > a:
        a, b = x, a
    elif x > b:
        b = x
return a * b
```

Invariant: after each digit, `a` and `b` are the largest and second largest digits of the prefix processed, counting multiplicity. A new maximum demotes the old maximum to second place; a value between them replaces second. Every pair of digits in `n` is bounded by `a * b` with these two maxima, so the final product is maximal. Two equal largest digits are handled naturally: the second occurrence fails the first test and sets `b = a` in the `elif`.

## Complexity

- **Time:** `O(log n)` - one pass over at most ten digits.
- **Space:** `O(1)`.

## Edge cases

- `n = 10`: digits 1 and 0, answer 0.
- `n = 22`: answer 4, the same digit used twice because it appears twice.
- A maximum digit occurring once: it pairs with the second largest, not itself.
- Digits containing 0: they only matter when there is nothing larger.
- `n = 10^9`: digits 1 and nine 0s, answer 0.
