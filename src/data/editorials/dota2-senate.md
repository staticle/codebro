Senators take turns in the given order, round after round; an active senator either bans one opponent for good or declares victory when only their own party remains. Both sides play optimally. The trap is simulating literally with a mutable string and ban flags, which costs `O(n^2)` as each ban rescans the round; two queues keep the circular order in `O(n)` total.

## Approach

- Put the indices of `'R'` senators in one queue and `'D'` in another, in Senate order.
- While both queues are non-empty, take the fronts `r` and `d`:
  - the smaller index acts first and bans the other senator, so the banned one is simply not re-queued;
  - the winner is appended with index `+ n`, meaning its next turn in the following round.
- The party whose queue is non-empty when the loop ends wins.

```text
qr = [i | senate[i] == 'R']
qd = [i | senate[i] == 'D']
n = len(senate)
while qr and qd:
    r = qr.pop_front()
    d = qd.pop_front()
    if r < d: qr.push_back(r + n)
    else: qd.push_back(d + n)
return "Radiant" if qr else "Dire"
```

Each queue holds the still-active senators of one party in circular turn order, with index `i + round*n` encoding their next turn; the smallest index is always the next senator to act. When a senator acts, banning an opponent is at least as good as declaring victory, since opponents still exist. Banning the opponent whose turn is soonest is never worse than banning any other: everyone else's relative order is unchanged, so the earliest threat is the only one that could act before our next turn. Popping both fronts and re-queueing only the winner eliminates exactly one senator per iteration, preserving the invariant. When one queue empties, all remaining active senators belong to the other party, which declares victory.

## Complexity

- **Time:** `O(n)` - each iteration permanently removes one senator, so at most `n - 1` iterations.
- **Space:** `O(n)` - the two queues together hold at most `n` indices.

## Edge cases

- All senators from one party: one queue is empty and the answer is immediate.
- `n = 1`: the single senator's party wins.
- `"RD"` gives `"Radiant"`, and `"RDD"` gives `"Dire"`, matching the examples.
- Ties never happen: indices are distinct, so `r < d` is a strict decision.
- A senator banned before its turn is skipped automatically because it left its queue.
- The `+ n` offset is applied every round; indices keep growing, but their relative order stays correct.
