We must fill `amount[0] + amount[1] + amount[2]` cups, where each second we may fill two cups of different water types or one cup of any type. Every amount is at most 100, so even a per-second simulation is tiny. The trap is a formula used without justification, or greedily pairing cups of the same type - which wastes a second whenever two types both still need cups.

## The key observation

Two lower bounds decide the answer. First, every second fills at most two cups, so at least `ceil(S / 2)` seconds are needed for `S` cups. Second, if the largest amount is `a`, that type needs `a` seconds on its own, because a second fills at most one cup of a given type; other types can never speed that up. Both bounds are achievable by always filling the two currently largest types, so the answer is `max(ceil(S / 2), a)` - and the reference simulation performs exactly that greedy, one second at a time.

## Approach

- Keep a counter `seconds`, initially 0.
- While the total of `amount` is positive:
  - Sort the three amounts ascending.
  - Increment `seconds`.
  - Fill one cup of the largest type: decrement `amount[2]`.
  - If another type still has cups, fill one of the second largest as well: `amount[1] = max(0, amount[1] - 1)`.
- Return `seconds`.

```text
seconds = 0
while amount[0] + amount[1] + amount[2] > 0:
    amount.sort()
    seconds += 1
    amount[2] -= 1
    if amount[1] > 0:
        amount[1] -= 1
return seconds
```

The greedy is optimal by an exchange argument: consider any second in an optimal schedule. If two types are nonempty, pairing the two largest cannot be worse than any other pair - if it paired `x` with `y` while a larger `z` was idle, swapping `z` for `x` leaves a remaining demand vector that is no larger after sorting, so the schedule still finishes no later. When only one type remains, one cup per second is forced. Therefore the greedy finishes in `max(ceil(S / 2), a)` seconds, and neither lower bound can be beaten. Each iteration fills one cup of the largest type and, when possible, one of the next largest, which keeps the largest remaining amount from running ahead of the rest.

## Complexity

- **Time:** `O(S)` iterations with a constant-size sort, where `S <= 300`; the closed form is `O(1)`.
- **Space:** `O(1)` - three counters.

## Edge cases

- `[0, 0, 0]`: the loop never runs, answer 0.
- `[5, 0, 0]`: only one type, five seconds.
- `[1, 1, 1]`: two seconds - one second fills two types, one fills the last.
- `[1, 4, 2]`: four seconds, the warm cups dominate.
- `[5, 4, 4]`: seven seconds, bounded by `ceil(13 / 2)`.
- Equal amounts: every second pairs two of them until one remains.
