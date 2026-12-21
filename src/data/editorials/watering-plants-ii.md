Alice waters from the left and Bob from the right at the same time, each with a can of fixed capacity. A can must be refilled exactly when it cannot fully water the next plant on that person's side. Simulating a global timeline is unnecessary: the two sides are independent until they meet, so two pointers with two remaining-water counters suffice. The only subtle case is the middle plant when `n` is odd.

## Approach

Set `a = capacityA`, `b = capacityB`, `i = 0`, and `j = n-1`. While `i < j`, handle Alice's plant and Bob's plant independently:

- if `a < plants[i]`, increment the refill count and reset `a` to `capacityA`, then subtract `plants[i]`;
- if `b < plants[j]`, do the same for Bob, then subtract `plants[j]`;
- move `i` right and `j` left.

When `i == j`, one plant remains. The person with more water must water it (Alice wins a tie), so a refill is needed only when `max(a, b) < plants[i]`. Because every plant fits within both capacities, that refill is always enough.

```text
a = capacityA
b = capacityB
ans = 0
i = 0
j = n - 1

while i < j:
    if a < plants[i]:
        ans += 1
        a = capacityA
    a -= plants[i]

    if b < plants[j]:
        ans += 1
        b = capacityB
    b -= plants[j]

    i += 1
    j -= 1

if i == j and max(a, b) < plants[i]:
    ans += 1

return ans
```

The invariant is that after each iteration, `a` and `b` are the water remaining after every plant outside `[i, j]` has been watered. A refill is forced whenever the current can is too small, so counting it immediately is optimal - there is no choice that could avoid it. At the middle, choosing the can with more water minimizes the chance of another refill; if even that can is insufficient, exactly one refill is unavoidable.

## Complexity

- **Time:** `O(n)` - each plant is watered once as the pointers move inward.
- **Space:** `O(1)` - only the two water levels and the counter.

## Edge cases

- `n == 1`: the middle rule applies immediately; by the constraints both capacities already cover the plant, so no refill is needed.
- Even `n`: the pointers cross, with no middle plant.
- Odd `n`: the middle plant is handled by the `max(a, b)` test.
- A can exactly equals the plant's need: no refill, since the condition is strict `<`.
- Both people reach the middle: Alice waters on equal water, but the refill decision depends only on the maximum.
- One side may refill several times while the other never does; the counters track them separately.
