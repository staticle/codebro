We choose the initial order of a deck so that the process - reveal the top card, then move the next top card to the bottom, repeat - reveals the cards in increasing order. The values are unique and there are at most 1000 cards. The naive trap is forward simulation: trying orders, or simulating a guessed arrangement and patching it, which is fiddly because moving cards to the bottom permutes the remaining deck in a non-obvious way. The reference runs the process backwards.

## The key observation

The forward process is deterministic and invertible. If we know the state just after one step, we can undo it: move the card at the bottom back to the top, then put the revealed card on top. Starting from the final (empty) state and inserting the values in decreasing order reconstructs the initial deck, and the queue's front is always the top.

## Approach

- Sort the deck values in decreasing order and process them from largest to smallest with a deque.
- If the deque is non-empty, undo the "move top to bottom" by moving the last element to the front.
- Push the current value onto the front.
- After all values are processed, the deque read front to back is the answer.

```text
q = empty deque
for v in sorted(deck, descending):
    if q not empty:
        q.push_front(q.pop_back())
    q.push_front(v)
return list(q)
```

The invariant is that the forward process run on `q` reveals the already-inserted values in increasing order. Now insert `v`, the smallest value so far: the algorithm sets `q' = push_front(push_front(pop_back(q)))`. Forward on `q'` reveals `v` first, leaving `push_front(pop_back(q))`; moving its front to the bottom yields exactly `q`, which by induction reveals the rest increasingly. So the invariant is preserved, starting from the empty deque, and the final `q` is an initial deck that reveals all values in increasing order.

## Complexity

- **Time:** `O(n log n)` for sorting plus `O(n)` deque operations, each `O(1)`.
- **Space:** `O(n)` for the deque and the returned array.

## Edge cases

- One card: no rotation happens, the answer is the card itself.
- Two cards `[1,1000]`: the larger is inserted first, rotated, then the smaller goes in front, giving `[1,1000]`.
- Already sorted input: the reconstruction still produces the reveal order, not the input order.
- Strictly decreasing input: same algorithm, since it sorts first.
- Duplicate values cannot occur by the constraints, so "increasing" is unambiguous.
- Maximum size 1000: linear deque work after the sort, no simulation of `n^2` steps.
