Group nodes at odd positions before nodes at even positions, keeping the relative order within each group, in `O(n)` time and `O(1)` space. Positions, not values, decide the group - the first node is odd. The naive traps are swapping values (the problem is about where nodes go) and copying nodes into arrays (violating the `O(1)` space requirement).

## Approach

Split the list into two interleaved chains and stitch them back together. Keep `a` = tail of the odd chain, `b` = tail of the even chain, and `c` = head of the even chain (it must be remembered, since the even nodes get detached from the start).

While `b` has a next node, the node after `b` is the next odd node and the one after that the next even node:

- `a.next = b.next` (append the next odd node), then `a = a.next`
- `b.next = a.next` (append the next even node), then `b = b.next`

Now `a` is the last odd node and `b` is the last even node (or `null`). Set `a.next = c` to append the even chain, and return the head.

```text
if head == null: return null
a = head
b = head.next
c = b
while b != null and b.next != null:
    a.next = b.next
    a = a.next
    b.next = a.next
    b = b.next
a.next = c
return head
```

The invariant is that after `t` iterations, the odd chain starting at `head` contains the first `t + 1` odd-positioned nodes and the even chain starting at `c` contains the first `t + 1` even-positioned nodes, each in original order, while `b` is the next even node to process. Each iteration moves one odd and one even node into their chains without losing the rest of the list, because `b.next` is read into `a.next` before the relinking. When the loop stops, either `b` is `null` or `b.next` is `null`, so the even chain is complete; appending it to the odd tail yields the odd group followed by the even group.

## Complexity

- **Time:** `O(n)` - one pass; every node is relinked once.
- **Space:** `O(1)` - a few pointers, no allocation.

## Edge cases

- Empty list: return `null`.
- One node: `b` is `null`, the loop is skipped, `a.next = c = null`, head is returned.
- Two nodes: the loop is skipped (`b.next` is null), odd then even, unchanged.
- Odd number of nodes: the last node is odd; the even chain ends before it.
- Even number of nodes: the last node is even and becomes the final node after stitching.
- Values are irrelevant - duplicates like `[1,1,1]` are reordered by position only.
