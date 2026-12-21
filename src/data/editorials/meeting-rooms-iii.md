There are `n` numbered rooms and a list of meetings `[start, end)`. Meetings are processed by original start time: each takes the lowest-numbered free room, and if none is free it waits until one is, keeping its duration. Return the room that hosted the most meetings, lowest number on a tie. Time values can be large, so simulating minute by minute is hopeless; the naive scan over all rooms per meeting is `O(n * m)` and also unnecessary - two heaps suffice.

## Approach

Sort the meetings by start time. Keep:

- `idle`: a min-heap of free room numbers (initially `0 .. n-1`).
- `busy`: a min-heap of `(end, room)` for occupied rooms.
- `cnt[room]`: how many meetings each room hosted.

For each meeting `(s, e)`:

- Release every busy room whose meeting ends at or before `s` into `idle` - intervals are half-open, so `end == s` frees the room.
- If `idle` is non-empty, pop the smallest room and push `(e, room)`.
- Otherwise pop the earliest-ending busy room `(t, room)` and push `(t + (e - s), room)`: the delayed meeting starts when the room frees, with the original duration.
- Increment `cnt[room]`.

Finally scan rooms in order and keep the one with the largest count, using a strict comparison so the lowest index wins ties.

```text
sort meetings by start
idle = min-heap(0 .. n-1)
busy = empty min-heap of (end, room)
cnt = [0] * n
for (s, e) in meetings:
    while busy not empty and busy.top.end <= s:
        (_, room) = busy.pop()
        idle.push(room)
    if idle not empty:
        room = idle.pop()
        busy.push((e, room))
    else:
        (t, room) = busy.pop()
        busy.push((t + e - s, room))
    cnt[room] += 1
return index with maximum cnt, smallest on ties
```

Meetings are processed in original start order, so a delayed meeting never jumps ahead of a later-starting one - exactly the "earlier original start gets the room" rule. The idle heap guarantees the lowest-numbered free room is chosen, and the busy heap guarantees that when nothing is free, the room that frees first is taken, with the meeting shifted by the wait and its duration preserved. Releasing before assigning is correct because the interval is half-open.

## Complexity

- **Time:** `O(m log m + m log n)` for `m` meetings - sorting, then one heap operation per meeting.
- **Space:** `O(n)` for the heaps and counters.

## Edge cases

- A room freed exactly at `s` is reused, thanks to `<=`.
- One room: every meeting is serialized, each shifted to follow the previous.
- More meetings than rooms: whenever all rooms are busy, the earliest-ending room is reused and durations are preserved through repeated delays.
- Ties in end times: the heap breaks them by room number, which does not affect the counts.
- The answer starts at room 0 and only moves on a strictly larger count, so ties keep the lowest number.
