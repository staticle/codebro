Given two singly linked lists sorted in increasing order, splice them into one sorted list and return its head. Either list may be empty and each holds at most a few thousand nodes. The naive traps are all about the head: the merged head is not necessarily `l1`, inserting at the front requires special handling when the result is still empty, and it is easy to forget the leftover tail once one list runs out.

## Approach

Use a dummy node as a stand-in head and a `tail` pointer into the result. While both lists have nodes, compare their front values, link the smaller node after `tail`, and advance that list. When one list is exhausted, link the rest of the other directly - it is already sorted and all its values are at least the last chosen one.

```text
dummy = new ListNode(0)
tail = dummy
while l1 != null and l2 != null:
    if l1.val <= l2.val:
        tail.next = l1
        l1 = l1.next
    else:
        tail.next = l2
        l2 = l2.next
    tail = tail.next
tail.next = l1 if l1 != null else l2
return dummy.next
```

## Correctness

Invariant: before each iteration, the chain `dummy.next ... tail` is sorted, contains exactly the nodes removed from the two inputs so far, and `tail` is its last node. The smallest remaining value overall is the front of one of the two lists (each list is sorted), and the comparison picks it, so appending it keeps the chain sorted and the invariant holds. When the loop ends one list is empty; every node of the other is at least the last appended value, so appending the whole remainder keeps the chain sorted and includes every node exactly once. `dummy.next` is the merged head because the dummy is never part of the result. Using `<=` keeps equal-valued nodes from `l1` first, a stable merge.

## Complexity

- **Time:** `O(m + n)` - each node is examined once.
- **Space:** `O(1)` extra - the nodes are relinked, not copied.

## Edge cases

- Both lists empty: returns `null`.
- One list empty: the loop is skipped and the other list is returned unchanged.
- Equal values in both lists: both are kept, `l1`'s first.
- Very different lengths: the long remainder is attached in one step.
- A single node in each list: the loop runs once, the leftover is attached.
