Sort a singly linked list with insertion sort and return the sorted head. Insertion sort is $O(n^2)$ in the worst case, but on a linked list it has a real advantage: once the insertion point is known, splicing a node costs $O(1)$ and no extra array is needed. The trap is to give up on the list - copying values into a vector and sorting defeats the exercise - or to rescan the sorted prefix from the head for every node while also losing track of where the sorted part ends.

## Approach

Keep a sorted prefix at the front of the list and a pointer `cur` to the first unsorted node. A sentinel `dummy` sits before everything, with `dummy.next = head`, and `pre` points at the last node of the sorted prefix.

1. If `pre.val <= cur.val`, the prefix is still in order: advance `pre` and `cur`.
2. Otherwise `cur` belongs somewhere inside the prefix. Walk `p` from `dummy` while `p.next.val <= cur.val`, then splice: `t = cur.next`, `cur.next = p.next`, `p.next = cur`, `pre.next = t`, and continue with `cur = t`.

The sentinel makes insertion at the very front uniform, and it guarantees the scan stops before the end: since `cur.val < pre.val`, some node in the prefix is larger, so `p.next` is never null while dereferencing it.

```text
if head is null or head.next is null: return head
dummy = node(head.val, next=head)
pre = dummy
cur = head
while cur is not null:
    if pre.val <= cur.val:
        pre = cur
        cur = cur.next
    else:
        p = dummy
        while p.next.val <= cur.val:
            p = p.next
        t = cur.next
        cur.next = p.next
        p.next = cur
        pre.next = t
        cur = t
return dummy.next
```

Invariant: at the top of each iteration, `dummy.next` is a sorted permutation of the original first $k$ nodes and `pre` is its last node, while `cur` is the $(k+1)$-th original node. The fast path preserves this by extending the sorted run. The slow path removes `cur` and reinserts it after the last node with value $\le$ `cur.val`, so the prefix stays sorted and grows by one. Initially the prefix is the first node, so by induction the whole list ends sorted.

## Complexity

- **Time:** $O(n^2)$ worst case (descending input scans the whole prefix each time), $O(n)$ best case (already sorted).
- **Space:** $O(1)$ extra - a few pointers and one sentinel node.

## Edge cases

- Empty list or a single node: returned unchanged by the early exit.
- Already sorted: only the fast path runs, linear time.
- Strictly reversed: every node is inserted at the front, the quadratic worst case.
- Duplicates: the `<=` scan inserts after equal values, keeping equal elements in their original relative order.
- Negative values: comparisons are ordinary numeric comparisons.
