Buildings stand in a row with given heights; moving to a taller building costs either one ladder or the height difference in bricks, while moving to an equal or shorter one is free. Return the furthest building index reachable with the given bricks and ladders. The naive trap is committing to a fixed strategy (ladders first, or bricks first): the right choice depends on future heights, since a ladder saved for a later huge jump can be worth many bricks now.

## The key observation

Among all upward jumps seen so far, ladders should cover the largest ones: a ladder covering a jump saves exactly that many bricks, so assigning ladders to the $L$ biggest jumps minimizes brick spend. A min-heap of jump sizes kept at size at most $L$ gives exactly that - the heap holds the jumps currently covered by ladders, and its smallest entry is evicted to bricks when a bigger jump arrives.

## Approach

1. Walk $i$ from 0 to $n-2$ and take $d = heights[i+1] - heights[i]$.
2. If $d > 0$, push $d$ into a min-heap.
3. If the heap now has more than `ladders` entries, pop the smallest and pay it with bricks: `bricks -= popped`.
4. If bricks become negative, the jump from $i$ to $i+1$ cannot be afforded under the best ladder assignment - return $i$.
5. If the walk completes, return $n-1$.

```text
heap = min-heap
for i in 0 .. n-2:
    d = heights[i+1] - heights[i]
    if d > 0:
        push d into heap
        if size(heap) > ladders:
            bricks -= pop_min(heap)
            if bricks < 0: return i
return n - 1
```

At every step the heap holds the `ladders` largest upward jumps seen so far (or fewer), and the bricks spent are exactly the sum of all other upward jumps. That is the minimum possible brick cost for any assignment of ladders to those jumps, by an exchange argument: if a smaller jump is laddered while a larger one is paid with bricks, swapping the ladder to the larger jump never increases brick use. Hence when bricks go negative at building $i$, no assignment can afford the jump to $i+1$, so $i$ is the furthest reachable. Downhill moves cost nothing and are always taken.

## Complexity

- **Time:** $O(n \log L)$ - one heap operation per upward jump, with heap size at most $L + 1$.
- **Space:** $O(L)$ for the heap.

## Edge cases

- No upward jumps: the walk reaches the last building, $n-1$.
- More ladders than upward jumps: every jump is free, reach the end.
- `bricks = 0`: only ladder-covered jumps are possible.
- One building: the loop is empty, return `0`.
- A jump neither resource can cover: returns the building just before it.
- Ladders could also cover a small jump: the heap always prefers the largest, so the smallest covered jump is evicted first.
