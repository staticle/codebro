Xiaokou starts with 1 health and walks the rooms in order, except that a monster room (negative `nums[i]`) can be moved to the end of the order, one move at a time; health must stay positive after every visited room. Return the minimum moves, or `-1` if no order works. The naive traps are sorting all monsters by damage (only moves to the end are allowed, and the relative order of everything else is fixed) and postponing the first monster that would kill him (a later, larger monster would have been the better choice).

## The key observation

When the running health would become non-positive, at least one monster seen so far must be postponed. Postponing the most damaging one costs the same single move and leaves the most health for the rest of the prefix, so it is never worse. A min-heap of the negative rooms gives that monster in $O(\log n)$.

## Approach

```text
heap = empty min-heap
health = 1
ans = 0
deferred = 0
for x in nums:
    if x < 0: push x
    health += x
    if health <= 0:
        ans += 1
        deferred += heap[0]
        health -= pop(heap)
health += deferred
return -1 if health <= 0 else ans
```

When a monster is popped, its damage is removed from the current health (`health -= x` adds `|x|` back) and recorded in `deferred`; at the very end all postponed rooms are visited after every gain, so their total damage is applied once: `health += deferred`.

The invariant is that after processing a prefix, `health` is the health after all non-postponed rooms of that prefix, and `ans` rooms have been postponed. If `health <= 0`, any successful schedule must postpone something from this prefix; exchanging it for the most damaging monster cannot lower health at any earlier point and keeps the move count the same. By induction the greedy move count is minimal. At the end, `health + deferred` equals $1 + \sum nums$ - the final health is the same no matter the order - so the final check is exactly whether surviving is possible at all.

## Complexity

- **Time:** $O(n \log n)$ - one heap push per monster, at most $n$ pops.
- **Space:** $O(n)$ for the heap.

## Edge cases

- No monsters, or no health dip: `0`.
- Total sum makes survival impossible ($1 + \sum nums \le 0$): `-1`, e.g. `[-200, -300, 400, 0]`.
- A zero room changes nothing.
- Several monsters of equal damage: any of them is an equally good move.
- A monster may be postponed even if it did not itself cause the dip - the heap picks the worst one.
- Positive rooms later can pay for postponed damage, so the answer is checked only at the end.
