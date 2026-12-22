Given the head of a singly linked list with up to 5000 nodes, reverse it and return the new head. The list may be empty. The naive trap is to reverse only the values, or to copy the nodes into an array and rebuild - both are $O(n)$ extra memory for a problem that needs none - and recursive reversal, while short, uses $O(n)$ stack and can overflow on the maximum list. The reference solutions are all iterative.

## The key observation

Reversal is a re-wiring of `next` pointers: each node should point to the node that used to precede it. If we keep a pointer to the already-reversed prefix and a pointer to the first node not yet reversed, one step moves a single node from the second group to the first without losing the rest of the list - provided the successor is saved before overwriting `next`.

## Approach

The C reference uses the classic three pointers: `prev = NULL`, `curr = head`; while `curr` is non-null, save `next = curr.next`, set `curr.next = prev`, advance `prev = curr`, `curr = next`; return `prev` (not `head`, which is now the tail). The Java, Kotlin and C# references do the same thing with a dummy head: they remove the current node and insert it at the front of the result list - `curr.next = dummy.next; dummy.next = curr` - then return `dummy.next`. Both are one pass over the list.

```text
prev = null
curr = head
while curr != null:
    next = curr.next
    curr.next = prev
    prev = curr
    curr = next
return prev
```

Correctness: at the top of each iteration, `prev` heads the reversed version of the nodes already processed, `curr` is the first unprocessed node, and the unprocessed tail is still linked in its original order. Saving `next` keeps that tail reachable; pointing `curr.next` at `prev` prepends `curr` to the reversed part; the two advances restore the invariant with one more node processed. When `curr` is null every node has been moved, so `prev` is the complete reversed list. The dummy-head variant maintains the same invariant with `dummy.next` as the reversed prefix.

## Complexity

- **Time:** $O(n)$ - one visit per node.
- **Space:** $O(1)$ - three pointers (or two plus a dummy).

## Edge cases

- Empty list: the loop never runs and `null` is returned.
- One node: its `next` becomes null and `prev` ends on it - the same node is returned.
- Two nodes: the tail becomes the head.
- Long lists: iterative, so no stack overflow at 5000 nodes.
