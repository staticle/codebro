Each book late by `daysLate[i]` days carries a penalty: 1 if exactly one day late, `2 * daysLate[i]` for 2 to 5 days, `3 * daysLate[i]` beyond 5. Sum over all books. The constraints are trivial (`n <= 100`, days up to 100); the only real trap is the piecewise structure itself - the formula is not continuous, since 1 day costs 1 but 2 days cost 4, and the middle branch silently covers 2 through 5.

## Approach

Evaluate the three-way rule per book and accumulate. Check the boundary cases in an order that cannot misclassify: `daysLate == 1` first (it is its own constant, not a multiple), then `daysLate > 5`, and let everything else fall through to `2 * daysLate` - the fall-through is exactly the `2..5` band, so no explicit lower bound is needed.

```text
total = 0
for d in daysLate:
    if d == 1:
        total += 1
    else if d > 5:
        total += 3 * d
    else:
        total += 2 * d
return total
```

Correctness is case exhaustion: `daysLate[i] >= 1` always, so every value lands in exactly one branch - 1, in `(5, infinity)`, or in `[2, 5]` - and each branch applies precisely the penalty the rule prescribes for its band. Summing independent per-book penalties gives the total, since the rule defines the penalty as a function of each book's days alone. The ordering of the tests matters only for clarity: `d == 1` must be tested before the `2 * d` fall-through, or a one-day-late book would be charged 2; `d > 5` versus the fall-through is mutually exclusive by construction, so their order is irrelevant.

## Complexity

- **Time:** $O(n)$ - one pass, constant work per book.
- **Space:** $O(1)$ beyond the input.

## Edge cases

- Single book: the penalty is that book's band value.
- `daysLate = 1` mixed with larger values: the flat 1 applies only to the 1-day book.
- Boundary days 5 and 6: `2 * 5 = 10` versus `3 * 6 = 18` - the branches differ sharply at the seam.
- All books one day late: total equals `n`.
- Maximum per book is `3 * 100 = 300`, total at most 30000 - no overflow anywhere.