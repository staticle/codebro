`customInterval(fn, delay, period)` must run `fn` on a linear schedule - the $k$-th call, counting from 0, waits `delay + period * k` after the previous call - and return a numeric id. `customClearInterval(id)` stops it. `setInterval` cannot express this because its delay is fixed, and Node's timer functions return objects rather than numbers, so the id must be something we choose. The naive traps are a plain `setInterval(fn, delay)` (ignores the growing period) and returning the timeout object as the id.

## Approach

The reference (TypeScript) emulates the schedule with a chain of one-shot `setTimeout`s:

- A module-level `Map<number, Timeout>` from id to the currently pending handle.
- `count` starts at 0 and `id = Date.now()`.
- `recursiveTimeout()` schedules `setTimeout(callback, delay + period * count)` and stores the handle under `id`.
- The callback runs `fn()`, increments `count`, and calls `recursiveTimeout()` again.
- `customClearInterval(id)` clears the stored handle and deletes the entry.

The closure `recursiveTimeout` captures `count` and `id`; the map is shared so the clear function can find the pending handle for an id even though a new handle is created on every round. Clearing cancels the pending timeout, and nothing reschedules after it, so the chain ends.

The API contract: the id is any number unique among active intervals; the map entry is replaced on each reschedule; `customClearInterval` is idempotent because the entry is deleted.

```text
handles = Map<id, timeoutHandle>

customInterval(fn, delay, period):
    count = 0
    id = Date.now()
    schedule():
        handle = setTimeout(() =>
            fn()
            count += 1
            schedule()
        , delay + period * count)
        handles.set(id, handle)
    schedule()
    return id

customClearInterval(id):
    if handles.has(id):
        clearTimeout(handles.get(id))
        handles.delete(id)
```

The invariant is that when the $k$-th callback runs, `count == k`, and the map holds exactly the handle of the next scheduled call, if any. The absolute firing time of call $k$ is $\sum_{i=0}^{k}(delay + period \cdot i) = (k+1)\,delay + period \cdot k(k+1)/2$. Clearing removes the only pending handle, so no further callbacks occur.

## Complexity

- **Time:** `O(1)` per firing. Over a cancel time $T$ the wait grows quadratically, so the number of firings is $m = O(\sqrt{T / period})$.
- **Space:** `O(1)` per active interval - one map entry.

## Edge cases

- `cancelTime < delay` - `fn` is never called.
- Cancelling exactly at a firing boundary - timer ordering decides; the tests avoid it.
- Two intervals active - distinct ids, though `Date.now()` can collide within the same millisecond; a counter would be safer.
- Clearing an unknown or already-cleared id - no-op.
- Clearing from inside `fn` - the callback still reschedules after `fn` returns; a cancelled flag checked in `schedule` would be needed to stop that.
- `fn` throwing - the chain stops because `schedule` is not reached; the reference does not handle it.
