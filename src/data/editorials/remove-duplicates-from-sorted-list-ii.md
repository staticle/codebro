You are given a sorted linked list and must delete every node whose value appears more than once, keeping only values that occur exactly once. This is the stricter version of "remove duplicates": a run of three equal values disappears entirely, not just down to one.

The naive traps are to keep one copy of each run (that solves the easier problem), to forget that the head itself can be deleted, or to unlink a run without repairing the pointer from the previous kept node. A hash set of seen values would use extra space and still need a second pass.

## The key observation

Because the list is sorted, all copies of a value form one contiguous run. So the task is: for each run, decide whether its length is one, and either keep it or unlink the entire run. A dummy node in front of the head turns "delete the head" into the same pointer surgery as any other run.

## Approach

The reference solution (Java) uses a dummy, a `pre` pointer to the last kept node, and `cur` to walk the list:

- `dummy = new ListNode(0, head)`, `pre = dummy`, `cur = head`.
- While `cur != null`:
  - Advance `cur` to the last node of its run: while `cur.next != null && cur.next.val == cur.val`, `cur = cur.next`.
  - If `pre.next == cur`, the run has a single node - nothing was skipped - so keep it: `pre = cur`.
  - Otherwise the run has duplicates: unlink it with `pre.next = cur.next` (`pre` stays where it is).
  - Move on: `cur = cur.next`.
- Return `dummy.next`.

```text
dummy = new ListNode(0, head)
pre = dummy
cur = head
while cur != null:
    while cur.next != null and cur.next.val == cur.val:
        cur = cur.next
    if pre.next == cur:
        pre = cur
    else:
        pre.next = cur.next
    cur = cur.next
return dummy.next
```

Correctness: the invariant is that everything before `pre.next` is final, `pre` is the last kept node (or the dummy), and `cur` is the first unprocessed node. Each iteration finds the maximal run starting at `cur`. If `pre.next == cur`, no node was skipped, so the run is a singleton and it becomes the new last kept node. Otherwise the run is longer than one, and `pre.next = cur.next` removes all of it at once. `cur` only moves forward, so every node is classified once, and the dummy makes an all-duplicate list return `null` naturally.

## Complexity

- **Time:** `O(n)` - the inner loop advances `cur`, and `cur` never moves backwards, so each node is visited a constant number of times.
- **Space:** `O(1)` - three pointers, no collection.

## Edge cases

- Empty list - `dummy.next` is `null`.
- Single node - returned unchanged.
- All values duplicated - the result is an empty list.
- Duplicates at the head - the dummy handles the removal.
- Duplicates at the tail - the run is unlinked to `null`.
- Several separate runs - each is processed independently.
- Negative values - only equality matters.
