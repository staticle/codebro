Given the head of a singly linked list and a value `x`, we must rearrange the nodes so that every node with value less than `x` comes before every node with value greater than or equal to `x`, while preserving the original relative order inside each group. Values may repeat, and a node equal to `x` belongs to the right group. The naive trap is to swap values pairwise or to partition like quicksort: both destroy the required stability, and rebuilding a list without terminating its tail can silently create a cycle.

The clean idea is to build two separate lists while walking the input once: one for nodes below `x`, one for the rest. Two dummy sentinels remove the special cases "the left list is empty" and "the right list is empty", and a tail pointer per list makes appending a single pointer write.

## Approach

Create dummy heads `l` and `r`, with tails `tl` and `tr` pointing at them. Walk the original list with `head`; for each node, append it after `tl` if its value is below `x`, otherwise after `tr`, and advance that tail. When the walk ends, the right list's tail may still point at some node that is now part of the left list, so set `tr.next = null` first. Then link `tl.next = r.next` and return `l.next`.

```text
l = new ListNode(); tl = l
r = new ListNode(); tr = r
while head != null:
    if head.val < x:
        tl.next = head; tl = head
    else:
        tr.next = head; tr = head
    head = head.next
tr.next = null
tl.next = r.next
return l.next
```

Invariant at the top of the loop: the nodes processed so far are split between the two lists in their original relative order, `tl` and `tr` point at their last nodes, and the unprocessed suffix is still reachable from `head`. One iteration moves exactly the next node to the end of the correct list, restoring the invariant. At termination every node has been placed, so the left list holds all nodes below `x` and the right list holds all the rest, each stable; concatenation gives the required order. Clearing `tr.next` is what makes the result a proper list rather than a cycle into the left part.

## Complexity

- **Time:** `O(n)` - each node is visited and relinked once.
- **Space:** `O(1)` - only the two sentinels and a few pointers, no new nodes per element.

## Edge cases

- Empty list: the loop is skipped, both lists are empty, and `null` is returned.
- Every node below `x`: the right list stays empty; `tr.next = null` is harmless and the left list is returned.
- Every node at or above `x`: the left list is empty and the right list is returned unchanged.
- `x` outside the value range: the whole list goes to one side.
- Duplicates equal to `x`: they go to the right group, preserving their order among themselves.
