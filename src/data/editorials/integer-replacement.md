Given a positive integer `n`, the legal moves are: halve an even `n`, or step an odd `n` to `n + 1` or `n - 1`. Return the fewest moves to reach 1. The naive trap is a breadth-first search or a memoized recursion over every value - correct, but unnecessary, because at even values the move is forced. The only decision happens at odd values, and with `n` up to `2^31 - 1` that decision can be settled by looking at two bits.

## The key observation

For an odd `n > 3`, what matters is `n mod 4`. If `n ≡ 3 (mod 4)` its low bits are `...11`: adding one carries into `...100`, exposing two free halvings. Subtracting one gives `...10`, which exposes only one. If `n ≡ 1 (mod 4)` the roles reverse and subtracting is the move that exposes two zeros. The single exception is `n = 3`: `3 → 2 → 1` takes two moves while `3 → 4 → 2 → 1` takes three, so there we must subtract.

## Approach

Walk down to 1, counting moves:

- even: shift right by one;
- odd, not 3, and the low two bits are `11`: increment;
- otherwise: decrement.

The order of the tests is what makes it work - the `n != 3` guard must come before the bit test.

```text
ans = 0
while n != 1:
    if n is even:               n = n / 2
    elif n != 3 and n % 4 == 3:  n = n + 1
    else:                       n = n - 1
    ans += 1
return ans
```

At every even value the only legal move is the halving, so an optimal sequence is fixed except at odd values. For odd `n` the two candidates lead to `n - 1` and `n + 1`, giving the recurrence `f(n) = 1 + min(f(n - 1), f(n + 1))` with `f(1) = 0`. Writing `n = 4q + 3` with `q ≥ 1`, incrementing reaches `4(q + 1)` and two halvings later `q + 1`, while decrementing reaches `4q + 2` and one halving later `2q + 1`; the mod-4 split says the increment path is never worse for those `q`, and an induction on `n` verifies the recurrence's choice at every odd value. At `n = 3` the comparison flips, which is why the guard exists. The loop therefore makes exactly the choice the recurrence prescribes, so `ans` is minimal.

## Complexity

- **Time:** `O(log n)` - a halving removes a bit; an increment adds at most one bit but is always followed by at least two halvings, so there are `O(log n)` moves in total.
- **Space:** `O(1)` - one counter and the value itself.

## Edge cases

- `n = 1`: the loop never runs, answer 0.
- `n = 3`: the guard forces `3 → 2 → 1`, two moves, not `3 → 4 → 2 → 1`.
- `n = 7`: increment and decrement tie at four moves; either path is optimal.
- `n = 2`: one halving.
- `n = 2^31 - 1`: the increment branch steps above the 32-bit signed maximum; the reference is Python, where integers are unbounded, and the answer is still minimal.
