Given the head of a singly linked list and an integer `k`, return the `k`-th node from the end, counting from 1 (the tail is the 1st). `k` is guaranteed to be valid. The naive trap is two passes - one to measure the length, one to walk to position `n - k` - which is correct but reads the list twice, and the array-based variant wastes $O(n)$ memory. A one-pass solution with two pointers is both shorter and cheaper.

## The key observation

If `fast` is exactly `k` nodes ahead of `slow`, then when `fast` walks off the end of the list, `slow` is exactly `k` nodes behind it - that is, at the `k`-th node from the end. The gap is preserved by moving both pointers together.

## Approach

Start both pointers at the head. Advance `fast` exactly `k` times. Then loop while `fast` is not null: move `slow` and `fast` one node each. Return `slow`. For `k = n` the first loop leaves `fast` null and `slow` at the head; for `k = 1` it leaves `fast` at the second node, so `slow` finishes at the tail.

```text
slow = head
fast = head
repeat k times:
    fast = fast.next
while fast != null:
    slow = slow.next
    fast = fast.next
return slow
```

Correctness: after the first loop, `fast` is `k` nodes ahead of `slow` (at index `k` when `k < n`, null when `k = n`). Each iteration of the second loop advances both pointers, preserving that gap. `fast` becomes null after exactly `n - k` iterations, at which point `slow` is at index `n - k`, the `k`-th node from the end in 1-based counting. The C reference additionally guards the advance with `fast != NULL`, which is harmless when `k <= n`.

## Complexity

- **Time:** $O(n)$ - each pointer moves at most `n` steps.
- **Space:** $O(1)$ - two pointers.

## Edge cases

- A single node with `k = 1`: the first loop moves `fast` to null, returns the head.
- `k = n`: returns the head immediately.
- `k = 1`: returns the tail.
- An empty list: impossible for valid `k`, but the C reference's `fast != NULL` guard keeps the advance safe.
- Very long lists: no recursion, so no stack overflow.
