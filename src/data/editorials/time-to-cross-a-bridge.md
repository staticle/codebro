Workers shuttle `n` boxes across a single-use bridge, and when several are ready the least efficient one goes first - where efficiency is the bridge round trip `left + right`, with the larger index losing ties. Naively tracking every worker at every minute is $O(nk)$; the reference is an event-driven simulation with four priority queues, $O((n + k) \log k)$.

## Approach

Sort the workers by `right + left` ascending (Python's stable sort keeps original index order on ties). After sorting, a larger index is always the less efficient worker, so a heap keyed by `-i` pops the least efficient one. Maintain:

- `wait_in_left`, `wait_in_right`: idle workers on each side, keyed by `-i`.
- `work_in_left`, `work_in_right`: busy workers, keyed by `(finish_time, i)`.

At each step, first release every busy worker whose finish time is `<= cur` into the matching waiting heap. Then:

1. If neither side has a waiting worker, jump `cur` to the earliest finish time (nothing can happen before then).
2. If a right-side worker is waiting, they have a box and cross left: `cur += left_i`. If no boxes remain undispatched and no right worker is waiting or working, this box is the last one - return `cur` before the put time, since the box has reached the left side.
3. Otherwise send a left-side worker right: `cur += right_i`, decrement the undispatched-box counter `n`, and schedule their pick completion.

The dispatch counter is the subtle rule: decrementing `n` per left-to-right crossing means no worker is sent once every box has been claimed.

```text
sort time by right + left
n_boxes = n, cur = 0
wait_left = heap(-i for all i), others empty
loop:
    release finished workers into waiting heaps
    left_ok  = n_boxes > 0 and wait_left
    right_ok = wait_right
    if not left_ok and not right_ok:
        cur = next finish time; continue
    if right_ok:
        i = pop least efficient from wait_right
        cur += left[i]
        if n_boxes == 0 and wait_right empty and work_right empty: return cur
        push (cur + put[i], i) into work_left
    else:
        i = pop least efficient from wait_left
        cur += right[i]; n_boxes -= 1
        push (cur + pick[i], i) into work_right
```

The priority order is exactly the statement's: right side before left, least efficient first, and the stable sort resolves the index tie-break. The counter `n_boxes` equals the number of boxes not yet picked up by any worker, so stopping dispatches when it hits zero implements the "no more workers once all boxes are claimed" rule. Every worker action is processed at the exact minute it becomes possible, so `cur` is always the elapsed time of the last event.

## Complexity

- **Time:** $O((n + k) \log k)$ - each of the $O(n)$ box trips and $O(k)$ worker transitions costs a heap operation.
- **Space:** $O(k)$ for the four heaps.

## Edge cases

- The answer is the arrival on the left side, not the put completion - return before adding `put_i`.
- `k = 1`: the single worker does everything serially.
- A worker finishing a pick while the bridge is free crosses immediately on the next iteration.
- Idle gaps: `cur` jumps straight to the next completion instead of ticking minute by minute.
- Multiple right workers waiting when the last box arrives: each earlier crossing returns only if no right worker remains, so the final one determines the answer.
