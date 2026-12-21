We may sort any substring of `s` in ascending order, any number of times, and must decide whether `s` can become `t`. Both are digit strings of length up to $10^5$, so anything that simulates sorts or searches over outcomes is hopeless.

The naive trap is to accept the multiset test: `s` and `t` containing the same count of each digit is necessary, but not sufficient. `"12345"` can never become `"12435"`, even though the digits match. A sort only removes inversions - it never creates one: within the sorted substring every out-of-order pair becomes ordered, and an already ordered pair (smaller before larger) stays ordered. Equivalently, a digit can move left only across digits larger than itself; it can never cross a smaller digit to its left.

## The key observation

Matching `t` left to right, the next target digit `x` must come from the earliest unused occurrence of `x` in `s`. That occurrence can move to the front exactly when no smaller digit still has an unused occurrence to its left - the smaller digit would block it forever.

## Approach

- Record, for each digit `0..9`, the queue of its indices in `s`, in increasing order.
- For each character of `t`, let `x` be its digit.
- If the queue for `x` is empty, a digit is missing or over-used: return `false`.
- Let `pos` be the front of the queue for `x`. For every digit `y < x` whose queue is non-empty, if its front is smaller than `pos`, return `false`.
- Otherwise pop the front of the queue for `x` and continue.
- If every character of `t` is matched, return `true`.

```text
queues[0..9] = indices of each digit in s, ascending
for c in t:
    x = int(c)
    if queues[x] is empty:
        return false
    for y in 0 .. x-1:
        if queues[y] not empty and queues[y].front < queues[x].front:
            return false
    queues[x].pop_front()
return true
```

The invariant after matching a prefix of `t` is that the queues hold exactly the unused characters of `s` in their original relative order, and the matched prefix was produced by legal sorts. If some smaller `y` is still left of `x`, then `x` would have to cross `y` to reach the current target slot, which ascending sorts forbid - so the rejection is necessary. Conversely, when no smaller digit blocks `x`, sorting the prefix up to `pos` brings an `x` to the front (all earlier characters are at least `x`), so `x` can legally be placed next - the greedy choice is safe and never loses a solution.

## Complexity

- **Time:** $O(10n)$ = $O(n)$ - each target character scans at most ten queues, and each index is pushed once and popped once.
- **Space:** $O(n)$ for the index queues.

## Edge cases

- Different digit counts (e.g. `s = "1"`, `t = "2"`): the empty queue rejects it.
- Equal digits in a row: the queues keep occurrences in order, so they are consumed one by one.
- Already equal strings: every front matches immediately, `true`.
- `"34521" -> "23415"`: `true`; `"12345" -> "12435"`: `false`.
- Digits can only be `0..9`, which is why ten fixed queues suffice.
