A stream yields `1, 2, ..., n`; each number can be pushed, and the top can be popped at any time. Build the strictly increasing `target` on the stack, bottom to top, and stop as soon as the stack equals it. Any valid operation list is accepted. The naive trap is to keep reading the stream after the target is complete, or to pop a number that belongs to the target - the second is avoided by treating the stack as "the target built so far", never as scratch space.

## Approach

Walk `target` with `cur`, the next stream value, starting at 1. For each `x` in `target`, every number strictly between `cur` and `x` is unwanted: `target` is strictly increasing and all smaller target values are already placed, so those numbers can never appear on the final stack. Discard each by emitting `Push` followed by `Pop`, then advance. Finally emit `Push` for `x` itself and advance again. The value `n` is never consulted beyond the guarantee `target[i] <= n`, because the process stops when the last target value is pushed.

```text
ans = []
cur = 1
for x in target:
    while cur < x:
        ans.append("Push")
        ans.append("Pop")
        cur += 1
    ans.append("Push")
    cur += 1
return ans
```

Invariant at the start of each step: the stack holds exactly the target values processed so far, in order, and `cur` is the next stream value. Any stream value below `x` that is not in `target` must be discarded, and push-then-pop is the only way to discard the current top, so each skipped value costs exactly one pair of operations. Pushing `x` extends the stack by the next required element, and because `target` is strictly increasing, no target element is ever popped. After the last step the stack equals `target` and the operations stop, so the emitted list is valid.

## Complexity

- **Time:** `O(n + len(target))` - `cur` only increases, and each skipped value emits two operations.
- **Space:** `O(n)` for the answer list, which holds at most `2 * target[-1]` operations.

## Edge cases

- `target` starts at 1: no push/pop pairs before the first push.
- `target = [1, 2]`, `n = 4`: stops after two pushes; 3 and 4 are never read.
- Consecutive target values: only pushes are emitted.
- `n == target[-1]`: the stream ends exactly at the last push.
- A single element `target = [x]`: `x - 1` push/pop pairs, then one push.
- Gaps of several values: each skipped value gets its own push/pop pair, so the stack never holds more than the target prefix plus one skipped value.
