Given the `head` of a singly linked list, delete the middle node - index `floor(n / 2)` with 0-based indexing - and return the head of the result. For `n = 1` the list becomes empty; for even `n` the middle is the later of the two central nodes (`n = 4` deletes index 2).

The naive solution walks the list once to count nodes, then again to the predecessor of the middle: two passes, and fiddly special cases for `n = 1`. The reference does it in one pass with two pointers, and the trap is the off-by-one: the middle for even lengths is the second of the pair, and deleting the head when `n = 1` must yield an empty list, not the original head.

## The key observation

If one pointer moves one node per step and another moves two, then after `t` steps the fast pointer is `2t` nodes from the head while the slow one is `t`. When the fast pointer runs out, the slow pointer is right where the middle is - or, with a dummy node in front, right before it. A dummy node removes all head special cases: the middle's predecessor always exists.

## Approach

The reference prepends a dummy node (`dummy.next = head`), starts `slow` at the dummy and `fast` at the head, and advances while `fast` and `fast.next` are both non-null:

```text
dummy = new ListNode(0, head)
slow = dummy
fast = head
while fast != null and fast.next != null:
    slow = slow.next
    fast = fast.next.next
slow.next = slow.next.next
return dummy.next
```

After the loop, `slow` is the node before the middle, so `slow.next = slow.next.next` unlinks exactly one node.

Why the pointers land there: after `t` iterations `fast` is at index `2t` and `slow` at index `t - 1` (the dummy is index `-1`). For odd `n = 2h + 1` the loop stops at `t = h` when `fast` is the last node, leaving `slow` at `h - 1`, the predecessor of the middle `h`. For even `n = 2h` it stops at `t = h` when `fast` is null, leaving `slow` at `h - 1`, the predecessor of index `h` - the later middle, as required. In both cases the node removed is `floor(n/2)`. For `n = 1` the loop never runs, `slow` is the dummy, and `dummy.next` becomes null: the empty list.

## Complexity

- **Time:** $O(n)$ - one pass, each node visited at most once by each pointer.
- **Space:** $O(1)$ - three pointers and one dummy node.

## Edge cases

- `n = 1`: returns an empty list (null).
- `n = 2`: deletes the second node, returns the first.
- Even `n`: deletes the later of the two middle nodes.
- Odd `n`: deletes the exact center.
- Very long lists ($10^5$ nodes): iterative, so no stack overflow.
