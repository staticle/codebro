Given a linked list and integers `m` and `n`, repeatedly keep `m` nodes and delete the next `n`, until the list ends, and return the head. There are up to `10^4` nodes, so a single pass is expected, and the follow-up explicitly asks for in-place modification. The naive traps are off-by-one errors at block boundaries (deleting the `m`-th kept node, or leaving one node of the deleted run), building a new list when splicing suffices, and mishandling the final short block where fewer than `n` nodes remain.

## Approach

Use one pointer `pre` that always points at the last kept node. In each round:

1. Advance `pre` exactly `m-1` times so it becomes the last of `m` kept nodes. If it falls off the end, the list is shorter than `m` and we are done.
2. From `pre`, walk `cur` up to `n` steps; `cur` ends at the last node to delete, or `null` if the list ends first.
3. Splice: `pre.next` becomes `cur.next` (or `null`).
4. Move `pre` to the first node of the next round and repeat.

```text
deleteNodes(head, m, n):
    pre = head
    while pre != null:
        for i = 1 .. m-1:
            pre = pre.next
            if pre == null: return head
        cur = pre
        for i = 1 .. n:
            cur = cur.next
            if cur == null: break
        pre.next = (cur == null) ? null : cur.next
        pre = pre.next
    return head
```

At the top of each round, `pre` is the last kept node and everything before it has already been processed correctly. The first loop keeps exactly `m` nodes (or stops at the end), and the second finds the end of the run to discard, never more than `n`. Splicing drops exactly that run and reconnects the following node, or terminates the list. Because `m >= 1`, the head is always kept, so returning the original head is correct, and each round strictly advances `pre` or terminates.

## Complexity

- **Time:** `O(L)` - every node is visited as kept or deleted at most once across all rounds.
- **Space:** `O(1)` - only two pointers, and the list is modified in place.

## Edge cases

- List shorter than `m`: returned unchanged.
- Fewer than `n` nodes after a kept block: the tail is deleted and the list ends.
- `n` reaches exactly the end: `cur` becomes `null`, so `pre.next` is set to `null`.
- `m = 1`: every block keeps one node and deletes up to `n`.
- `n = 1`: alternating keep/delete.
- Single node: the inner loops return or splice to `null` safely.
