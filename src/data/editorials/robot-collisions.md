Robots move on a line at the same speed with given positions, healths and directions, and collisions remove or damage them; we must return the surviving healths in the original input order. Positions reach $10^9$ and there are $10^5$ robots, so simulating time step by step is the naive trap. The constraint that matters is that all speeds are equal: only a robot moving right can ever meet one moving left, and their order along the line never changes.

## The key observation

Robots moving in the same direction never collide. A left-moving robot can only be hit from behind by right-moving robots that started to its left, and the first one it meets is the nearest such robot - the rightmost one. Sorting the robots by position turns that into a stack: push every right-mover, and when a left-mover arrives, resolve against the top of the stack until one side dies.

## Approach

Build the index order sorted by position. Walk it with a stack of indices of surviving right-moving robots:

- Direction `R`: push the index.
- Direction `L`: while the stack is non-empty and this robot still has health, fight the stack top `j`. The stronger loses one health and the weaker is set to 0 and popped (or both die on a tie).
- Finally, collect every health still positive, in the original index order.

Mutating `healths` in place marks removals, which is why the last filter needs no separate survivor set.

```text
order = indices sorted by positions
stack = []
for i in order:
    if directions[i] == 'R':
        stack.push(i); continue
    while stack not empty and healths[i] > 0:
        j = stack.top
        if healths[j] > healths[i]:
            healths[j] -= 1; healths[i] = 0
        else if healths[j] < healths[i]:
            healths[i] -= 1; healths[j] = 0; stack.pop()
        else:
            healths[j] = 0; healths[i] = 0; stack.pop(); break
return [h for h in healths if h > 0]
```

The invariant while scanning by position is that the stack holds exactly the right-moving survivors, in increasing position order, that can still collide with something to the right. A left-mover can only ever meet the nearest of them, so resolving the top first is physically exact; when it survives it continues to the next nearest, which is the new top. Each fight consumes health, so the while loop terminates, and every robot enters and leaves the stack at most once.

## Complexity

- **Time:** `O(n log n)` - the sort dominates; the stack scan is `O(n)` because each index is pushed and popped at most once.
- **Space:** `O(n)` for the order array and stack.

## Edge cases

- All robots move the same direction: no collisions, all healths survive.
- A left-mover with no right-mover to its left: the stack is empty and it survives untouched.
- Equal health on collision: both are removed.
- A strong right-mover can stop several left-movers, losing one health each time.
- A strong left-mover can destroy several right-movers in a row, popping them.
- Every robot destroyed: the filter returns `[]`.
- Unsorted positions: handled entirely by sorting the index order first.
