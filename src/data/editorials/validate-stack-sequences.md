We are given the push order and a proposed pop order, both permutations of the same distinct values, and must decide whether some sequence of push and pop operations on one empty stack produces exactly that pop order. Length is at most 1000. The naive trap is recursing over every choice of "push or pop" at each step, which branches exponentially; the reference instead simulates the only sensible strategy.

## The key observation

At any moment the next value that must be popped is `popped[i]`. If it happens to be on top of the stack, there is no choice but to pop it now: any other action would push new elements above it, and those would have to be popped before it - but the required next pop is `popped[i]` itself, so that is impossible in a valid sequence. When it is not on top, the only alternative is to push the next value from `pushed`. So the strategy "push each value, then pop while the top matches" is forced, not just a heuristic.

## Approach

- Keep an explicit stack and an index `i = 0` into `popped`.
- For each `x` in `pushed`: push `x`, then while the stack is non-empty and its top equals `popped[i]`, pop and advance `i`.
- Return `i == len(popped)` - the stack is empty exactly when every required pop happened.

```text
stk = []
i = 0
for x in pushed:
    stk.push(x)
    while stk not empty and stk.top == popped[i]:
        stk.pop()
        i += 1
return i == len(popped)
```

The invariant is that after processing a prefix of `pushed`, the stack holds exactly the pushed-but-not-yet-popped values in push order, and `popped[0..i-1]` have been popped in the required order. The while loop preserves it by only popping the next expected value. If the loop finishes with `i == n`, the simulation itself is a witness - push and pop interleaved exactly as the algorithm did - so the answer is genuinely attainable. If `i < n`, the greedy was forced at every step, so no other strategy could have popped more, and no valid sequence exists. Reading `popped[i]` is always safe: the stack size plus `i` equals the number of values pushed so far, so when `i` reaches `n` the stack is empty and the short-circuit on `stk` prevents the access.

## Complexity

- **Time:** `O(n)` - each element is pushed once and popped at most once.
- **Space:** `O(n)` for the stack in the worst case (a fully increasing push followed by reverse pops).

## Edge cases

- `pushed = [1,2]`, `popped = [2,1]`: push both, then pop - `true`.
- `pushed = [1,2]`, `popped = [1,2]`: pop `1` immediately after pushing it - `true`.
- Mismatched orders like `[1,2,3]` / `[3,1,2]`: `1` is buried under `2` when expected - `false`.
- Single element: always `true`, since it is pushed then popped.
- Immediate pops at every step: the while loop empties the stack as it goes.
- Elements are unique, so equality on top identifies the element unambiguously.
