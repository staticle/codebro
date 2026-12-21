Delete every node whose value equals `val` from a singly linked list and return the new head. The naive trap is to start at the head and splice from there: if the head itself matches, there is no previous node to rewire, and the function must return something other than the original head. A second trap is advancing after a deletion: the node that follows the removed one may match too, so the same `next` must be inspected again.

## Approach

Put a dummy node in front of the list. It is never returned as data, but it guarantees every real node has a predecessor, including the head. Keep `pre` pointing at the last node known to be kept, starting at the dummy. While `pre.next` exists, either keep it - if its value differs from `val`, advance `pre` - or splice it out by `pre.next = pre.next.next`, leaving `pre` where it is so the new successor is checked next. Finally return `dummy.next`.

```text
dummy = Node(-1, head)
pre = dummy
while pre.next != null:
    if pre.next.val != val:
        pre = pre.next
    else:
        pre.next = pre.next.next
return dummy.next
```

The invariant is that every node before `pre.next` has been examined and kept, none of them equals `val`, and `pre` is the last of them. Each iteration examines exactly `pre.next`: a non-match extends the kept prefix by one, a match removes that node without moving the boundary, so the next candidate is the following node. When `pre.next` becomes null, the kept prefix is the entire remaining list and all matches are gone. Because the dummy precedes the original head, a matching head is removed like any other node, and `dummy.next` is the correct new head.

## Complexity

- **Time:** `O(n)` - each node is visited once.
- **Space:** `O(1)` - only two pointers, regardless of list length.

## Edge cases

- Empty list: `dummy.next` is null; returns an empty list.
- Every node matches: all are spliced out; returns an empty list.
- The head matches but later nodes do not: the dummy handles it without special code.
- Consecutive matches: the no-advance rule removes them all.
- `val` absent: every node is kept and the list is unchanged.
- A recursive solution would recurse once per node - up to `10^4` deep, so the iterative version is safer.
