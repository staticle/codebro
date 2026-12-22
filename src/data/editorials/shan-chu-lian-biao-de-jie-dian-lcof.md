Given the head of a singly linked list and a value `val`, delete the node holding that value and return the (possibly new) head. Node values are distinct, so at most one node is removed. The naive trap is to walk with a pointer to the current node and try to delete it from itself: with no predecessor you cannot unlink it, and special-casing the head leads to duplicated code. Another trap is forgetting that the head itself can be the target, so returning the original `head` gives back a dangling first node.

## The key observation

Every node has a predecessor if we add a sentinel: a dummy node whose `next` is the real head. Then deleting is uniform - test `cur.next`, and if its value matches, replace `cur.next` with `cur.next.next`. The dummy also makes "delete the head" identical to every other case, and `dummy.next` is the answer.

## Approach

Create `dummy` with value 0 and `dummy.next = head`. Walk `cur` from `dummy` while `cur.next` is non-null. If `cur.next.val == val`, bypass the node (`cur.next = cur.next.next`) and stop - values are distinct. Otherwise advance `cur`. Return `dummy.next`. The C++ reference does exactly this; not freeing the removed node is explicitly allowed.

```text
dummy = new node(0, next = head)
cur = dummy
while cur.next != null:
    if cur.next.val == val:
        cur.next = cur.next.next
        break
    cur = cur.next
return dummy.next
```

Correctness: the invariant is that every node before `cur.next` has been examined and none holds `val`, so `cur.next` is the first candidate. If it matches, bypassing it preserves the order of all other nodes and removes exactly the one occurrence; if not, moving `cur` forward keeps the invariant. If no node matches, the loop ends with the list untouched. `dummy.next` is the original head unless the head was removed, in which case it is the second node - so the returned list is always correct.

## Complexity

- **Time:** $O(n)$ - each node is visited at most once.
- **Space:** $O(1)$ - one dummy node and one pointer.

## Edge cases

- The head holds `val`: the dummy handles it, returns the second node.
- The tail holds `val`: `cur.next.next` is null, the list is truncated correctly.
- The only node holds `val`: returns null.
- `val` is absent: the list is returned unchanged.
- Middle node: the common case, unlinked in one assignment.
