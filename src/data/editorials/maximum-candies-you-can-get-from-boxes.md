Boxes are numbered `0..n-1`. You start holding `initialBoxes`; each box has a status (already open or locked), a candy count, keys to other boxes and boxes nested inside. Opening a box lets you take its candies, use its keys and reach its contents. Maximize the total candies. The naive trap is a single pass over initially available boxes: a locked box you hold may become openable later when a key surfaces inside another box, and a box may be found after its key has already been used. The process must run to a fixed point.

## Approach

- Record held boxes in a `has` set, opened boxes in `took`, and start a queue with every initially held box whose status is open, adding its candies.
- Pop a box and process its keys: for each key, mark the target box open if it was locked; if that box is already held and not yet opened, enqueue it and add its candies.
- Then process the boxes contained in it: add each to `has`; if it is open and not yet opened, enqueue it and add its candies.
- Continue until the queue is empty and return the total.

```text
has = set(initialBoxes); took = empty; q = empty; ans = 0
for b in initialBoxes:
    if status[b] == 1: q.push(b); took.add(b); ans += candies[b]
while q not empty:
    b = q.pop()
    for key in keys[b]:
        if status[key] == 0:
            status[key] = 1
            if key in has and key not in took:
                q.push(key); took.add(key); ans += candies[key]
    for c in containedBoxes[b]:
        has.add(c)
        if status[c] == 1 and c not in took:
            q.push(c); took.add(c); ans += candies[c]
return ans
```

The invariants are that `has` is exactly the set of boxes obtained so far, `took` is exactly the set whose candies have been collected, and `status` reflects all keys discovered so far. Every time a key or a box becomes newly useful, the corresponding box is opened immediately, so when the queue drains no held box is both open and unopened. Since opening a box only adds resources and never removes any, the reachable closure is unique; the algorithm computes exactly that closure, and any legal strategy can open only boxes inside it. Hence the total is maximal.

## Complexity

- **Time:** `O(n + K + C)` where `K` and `C` are the total sizes of `keys` and `containedBoxes`; each box is opened at most once and each list entry is inspected once.
- **Space:** `O(n)` for the queue and the two sets.

## Edge cases

- An initial box that is locked and never keyed contributes nothing.
- A key for a box not yet found is recorded in `status` and used when the box appears.
- A box found after its key was already collected opens immediately on discovery.
- Cycles among contained boxes and keys terminate because `took` prevents re-opening.
- `initialBoxes` may be empty: the answer is `0`.
- Statuses are mutated, which is safe because each box's openness is monotone.
