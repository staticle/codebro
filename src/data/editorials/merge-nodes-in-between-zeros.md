You are given a linked list of non-negative integers that starts and ends with 0 and has no two consecutive zeros. Between each pair of consecutive zeros, merge the run of nodes into a single node holding their sum; the result contains no zeros. The traps are subtle: keeping the zeros, emitting an empty node for the trailing zero, or trying to splice the list in place and losing the tail pointer.

## Approach

Build a fresh list behind a dummy node. Skip the leading zero by starting at `head.next`, accumulate values into `s`, and whenever a zero is met, append a new node with `s` and reset. Because the final node is a zero, the last run is flushed too.

```text
dummy = new ListNode()
tail = dummy
s = 0
for cur = head.next; cur != null; cur = cur.next:
    if cur.val != 0:
        s += cur.val
    else:
        tail.next = new ListNode(s)
        tail = tail.next
        s = 0
return dummy.next
```

The invariant is that before each iteration, `s` is the sum of the current run (the nodes since the last zero) and `dummy.next..tail` is exactly the merged prefix. Since there are no two consecutive zeros, each zero after the first closes a non-empty run, so exactly one node per run is emitted; the list ends in a zero, so every run is closed. The leading and trailing zeros never produce nodes because the scan starts after the first one and the last one only flushes the final run.

## Complexity

- **Time:** `O(n)` - one pass over the nodes.
- **Space:** `O(1)` auxiliary (the dummy and two pointers); the output list uses one node per run.

The reference allocates new nodes rather than rewiring the old ones, which is why it needs no care about the original list after the pass.

## Edge cases

- `[0, 1, 0]`: returns `[1]`.
- `[0, 3, 1, 0, 4, 5, 2, 0]`: returns `[4, 11]`.
- `[0, 1, 0, 3, 0, 2, 2, 0]`: returns `[1, 3, 4]`.
- No consecutive zeros guarantees no zero-valued merged nodes; a run is never empty.
- Values up to 1000 and up to `2 * 10^5` nodes: the running sum fits easily in a 32-bit integer (at most about `2 * 10^8`).
