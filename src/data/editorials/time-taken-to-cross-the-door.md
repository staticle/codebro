One person crosses per second, and when both directions are waiting the door's previous use decides who goes: after an enter, enterers keep priority; after an exit, exiterers keep it; after an idle second, exiters go first. Within a direction the smallest index wins. The trap is treating the door as a plain FIFO or recomputing priorities per person - the priority is a single bit of state that persists across seconds, and the whole schedule can be simulated in one pass over time.

## Approach

Keep one FIFO queue per direction (`0` = enter, `1` = exit) and a pointer `i` into the sorted `arrival` array. At each second `t`:

1. Enqueue every person with `arrival[i] <= t` into `q[state[i]]`, advancing `i`. Because the array is sorted and indices are processed in order, each queue stays ordered by index - the tie-break comes for free.
2. If both queues are non-empty, serve `q[st]`, where `st` is the direction that has priority.
3. If only one queue is non-empty, set `st` to it and serve it - the direction of the last use is now that direction.
4. If both are empty, set `st = 1` (the door is idle, so a fresh contention would favor exiters) and just advance time.
5. Record `t` as the crossing time of whoever was served, then `t += 1`.

```text
q = [deque(), deque()], t = 0, i = 0, st = 1, ans = [0]*n
while i < n or q[0] or q[1]:
    while i < n and arrival[i] <= t:
        q[state[i]].append(i); i += 1
    if q[0] and q[1]:
        ans[q[st].popleft()] = t
    elif q[0] or q[1]:
        st = 0 if q[0] else 1
        ans[q[st].popleft()] = t
    else:
        st = 1
    t += 1
```

Invariant: entering second `t`, every person with `arrival <= t` is queued, nobody is served twice, and `st` equals the direction that wins a tie at `t` - it is the direction served in the previous busy second, or `1` after an idle second. The rules for the three cases above are exactly the statement's tie-breaking rules, so the person served at each second is the one the problem mandates, and recording `t` gives the required answer. `st` is only consulted when both queues are non-empty, so the reset after idleness cannot serve stale priority.

## Complexity

- **Time:** $O(n + \max arrival)$ - each second either serves one person or is idle, and idle seconds are bounded by the last arrival; every person is enqueued and dequeued once.
- **Space:** $O(n)$ for the queues and the answer array.

## Edge cases

- Everyone arrives at time `0` with mixed states: the first second favors exiters (door unused), and the direction then keeps priority until its queue empties.
- A long gap between arrivals: idle seconds reset the priority to exiters.
- Two people arriving together in the same direction: the smaller index is enqueued first and served first.
- One person alone at the door: served immediately, direction recorded.
- `n = 1`: the single person crosses at their arrival time.
