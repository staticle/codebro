Starting from an array of $n$ ones, one operation replaces a single element with the current total of the array. Given `target`, decide whether some sequence of operations produces it exactly. With $n$ up to $5 \cdot 10^4$ and entries up to $10^9$, forward search is hopeless: every state branches $n$ ways and values only grow. The productive direction is backward - undo the last operation instead.

## The key observation

In any reachable state with more than one element, the element written last is the unique maximum: it was set to the previous total, which is at least every other element plus at least one more (the overwritten element itself was at least 1). So the last operation is forced. If `mx` is the maximum and `t` is the sum of the rest, the predecessor is the same array with `mx` replaced by `mx - t`. If `mx <= t` there is no predecessor, so the target is impossible. Repeat until every element is 1.

## Approach

- Keep the total `s` and a max-heap of the current values.
- Pop the maximum `mx` and set `t = s - mx`.
- If `t == 0` (a single element) or `mx <= t`, return `false`.
- One reverse step is `mx -= t`, and the same element stays the maximum until it drops below `t`, so batch the repetitions: `x = mx % t`, using `t` when the remainder is `0` because the final subtraction lands exactly on `t`.
- Push `x` back and update `s = s - mx + x`.
- Once the heap top is 1, all elements are 1, so return `true`.

```text
s = sum(target)
heap = max-heap(target)
while top(heap) > 1:
    mx = pop(heap)
    t = s - mx
    if t == 0 or mx <= t:
        return false
    x = mx mod t
    if x == 0:
        x = t
    push(heap, x)
    s = s - mx + x
return true
```

Each reverse step is exactly the inverse of a forward step, and a forward step that produced a state must have written a maximum, so the reverse path is forced - there is no alternative to backtrack over. If the process reaches all ones, replaying the recorded steps forward constructs `target`. If it stops early, the current state has no predecessor at all, so no construction exists. Batching with the modulo applies the identical step several times, so it cannot change the outcome.

## Complexity

- **Time:** $O(n \log S \log n)$ - a pop replaces `mx` with a value below `mx / 2` (below `t` when `mx >= 2t`, and `mx - t < mx / 2` when `t < mx < 2t`), so each element is popped $O(\log S)$ times for $S = \sum target$, and each heap operation costs $O(\log n)$.
- **Space:** $O(n)$ for the heap.

## Edge cases

- `n = 1`: only `[1]` is reachable; the `t == 0` check rejects anything larger.
- Elements already equal to 1 are never popped, since only the maximum is processed.
- A value equal to the sum of the rest, such as `[1, 1]` or `[1, 1, 1, 2]`: rejected by `mx <= t`, because the written element must exceed the rest.
- Large targets: the total can reach $5 \cdot 10^{13}$, so fixed-width languages need 64-bit arithmetic.
- Ties among maxima only arise in unreachable states, and the `mx <= t` check rejects them.
