A row of asteroids, each with a size and a direction - positive moves right, negative moves left - collides until nothing can meet. A collision only happens when a right-mover is to the left of a left-mover; the smaller explodes, and equal sizes annihilate both. The naive traps are simulating movement step by step or rescanning the array after each collision, which is $O(n^2)$ and fiddly, and treating any adjacent pair of opposite signs as a collision: `[-5, 10]` moves apart and never meets.

## Approach

Keep a stack of asteroids that have survived so far and process the input left to right:

- A positive asteroid can never collide with anything already in the stack - everything there is to its left, and a left-mover on the left is moving away - so push it.
- A negative asteroid collides only with positive asteroids at the top of the stack, the nearest right-movers. While the top is positive and smaller than `-x`, pop it: `x` destroys it and keeps going.
- If the top is now equal to `-x`, pop it too: both explode.
- Otherwise, if the stack is empty or the top is negative (a left-mover, moving the same way), push `x`; if a larger positive remains, `x` is destroyed and is not pushed.

```text
stk = []
for x in asteroids:
    if x > 0:
        stk.push(x)
    else:
        while stk not empty and stk.top > 0 and stk.top < -x:
            stk.pop()
        if stk not empty and stk.top == -x:
            stk.pop()
        elif stk empty or stk.top < 0:
            stk.push(x)
return stk
```

The invariant is that after processing a prefix, the stack holds exactly the asteroids that survive from that prefix, in order. Adding a right-mover cannot create a collision with the stack, since all earlier survivors are to its left and either move right too (same speed, never meet) or move left (away from it). For a left-mover, the only possible opponents are the positive asteroids in the stack, encountered nearest first; the `while` loop removes exactly those it is larger than, the equality case annihilates the pair, and a larger positive stops it. Each popped asteroid is one that would genuinely have collided with `x`, so the simulation is exact, and by induction the final stack is the answer.

## Complexity

- **Time:** $O(n)$ amortized - each asteroid is pushed and popped at most once.
- **Space:** $O(n)$ for the stack.

## Edge cases

- All moving right, or all moving left: no collisions, the input is returned.
- `[8, -8]`: both explode, empty result.
- `[-2, -1, 1, 2]`: left-movers and right-movers never meet, unchanged.
- `[1, 2, 3, -10]`: one left-mover destroys several positives.
- `[2, -1]`: the positive survives, `[2]`.
- `[1, -2]`: the left-mover survives, `[-2]`.
- Two negatives in a row never collide; they move the same way.
