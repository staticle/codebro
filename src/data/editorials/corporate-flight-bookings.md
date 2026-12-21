There are `n` flights numbered `1..n`. Each booking `[first, last, seats]` reserves `seats` seats on every flight in the inclusive range, and we must return the total reserved seats per flight.

The constraint that matters is the product of the two sizes: `n` and the number of bookings are both up to $2 \cdot 10^4$, so expanding each booking over its range costs up to $4 \cdot 10^8$ increments - too slow in Python and uncomfortable everywhere else. The naive trap is exactly that range loop, or sorting bookings and merging them, which is more work than needed. A range addition followed by a final per-index value is the textbook difference-array situation: two $O(1)$ updates per booking, one prefix sum at the end.

## Approach

1. Allocate `diff` of length `n`, all zeros.
2. For each `[first, last, seats]`: add `seats` at index `first - 1`, and subtract `seats` at index `last` if `last < n`.
3. Replace `diff` with its prefix sums and return it.

```text
corpFlightBookings(bookings, n):
    diff = [0] * n
    for (first, last, seats) in bookings:
        diff[first - 1] += seats
        if last < n: diff[last] -= seats
    running = 0
    for i in 0..n-1:
        running += diff[i]
        diff[i] = running
    return diff
```

After the updates, the prefix sum at index `i` is $\sum_{k \le i} diff[k]$. A booking contributes `+seats` at `first - 1` and `-seats` at `last`, so its net contribution to the prefix sum is `seats` exactly when `first - 1 <= i < last`, that is, when flight `i + 1` lies in its range, and zero otherwise. Summing over all bookings gives the total reserved seats for each flight. The guard `last < n` matters because the subtraction index would otherwise fall off the array - the range ends at the array boundary and needs no cancelling update.

## Complexity

- **Time:** $O(n + b)$ - one pass over the bookings, one over the flights.
- **Space:** $O(n)$ for the difference array, which becomes the answer.

## Edge cases

- A booking ending at flight `n` - no subtraction is written.
- A single-flight booking (`first == last`) - add and subtract at adjacent indices.
- Overlapping bookings - the prefix sums add them naturally.
- A booking covering all flights - only the first index gets a positive update.
- `n = 1` - everything accumulates at index 0.
- Large totals - up to $2 \cdot 10^8$ seats on one flight, within 32-bit signed range, but intermediate difference entries can be negative.
