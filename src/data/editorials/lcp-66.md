Each exhibition day lists the booth types it needs, and the same booth may serve different days but not two slots on one day. Since booth types never substitute for each other, the problem splits by letter: for each type you must own as many booths as its busiest single day demands. Summing those maxima gives the answer. The traps are summing each day's needs (double-counting reusable booths) or forgetting repeats inside one day, like the two `c`s of `"accd"`.

## Approach

- Keep `available[c]`, the number of type-`c` booths already owned and free today.
- For each day, scan its letters: use a free booth if `available[c] > 0`, otherwise buy one and increment the answer.
- After the day, add every letter of the day back - used booths become free again for later days.

```text
available = {}
ans = 0
for day in demand:
    for c in day:
        if available[c] > 0:
            available[c] -= 1
        else:
            ans += 1
    for c in day:
        available[c] += 1
return ans
```

At the start of each day, `available[c]` equals the largest number of type-`c` booths any earlier day needed. During the day the greedy consumes free booths first and buys only when the day's demand exceeds what is owned, so it buys `max(0, dayCount(c) - available[c])`; afterwards `available[c]` becomes `max(available[c], dayCount(c))`. By induction it tracks the running maximum and `ans` is the sum of those maxima. That is a lower bound for any solution - each day needs that many of each type simultaneously - and owning exactly the maxima meets every day, so the greedy is optimal.

## Complexity

- **Time:** `O(total characters)` - each letter is processed twice.
- **Space:** `O(26)` for the counters, i.e. `O(1)`.

## Edge cases

- One day: the answer is the day's length.
- Repeated letters on a day (`"aa"`): two booths of that type.
- A quieter day than a previous one: no purchases, booths idle.
- Different letters never share a booth.
- A single exhibition needing one booth: answer `1`.
