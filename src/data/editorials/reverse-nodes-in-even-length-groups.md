A linked list is cut into consecutive groups of sizes `1, 2, 3, ...`; every group whose **actual** length is even is reversed in place. The last group may be shorter than its nominal size, and that actual length - not the nominal one - decides its parity. With up to `10^5` nodes the list must be walked, not copied into an array, and the naive trap is reversing a whole nominal block: the final group can be truncated, so a blind `l`-node reversal would run past the end or misjudge parity.

## The key observation

The first `l` groups contain exactly `l(l+1)/2` nodes. Counting `n` up front tells us which groups are full: group `l` is complete iff `l(l+1)/2 <= n`. Only the very last group can be partial, so it is handled after the loop with its real size `left = n - l(l-1)/2`.

## Approach

Count the nodes, put a sentinel `dummy` before the head, and keep `prev` pointing at the node before the current group. For each full group `l`: if `l` is even, reverse exactly `l` nodes following `prev` and reattach the block after `prev`; then advance `prev` `l` steps. Finally, if the leftover group has a positive even size, reverse it too.

The reversal helper is a standard iterative reverse bounded by a length: it stops after `l` nodes, remembers the original head as the block's tail, and connects that tail to the rest of the list.

```text
count n nodes
dummy.next = head
prev = dummy
l = 1
while l * (l + 1) / 2 <= n:
    if l is even:
        prev.next = reverse(prev.next, l)
    repeat l times:
        prev = prev.next
    l += 1
left = n - l * (l - 1) / 2
if left > 0 and left is even:
    prev.next = reverse(prev.next, left)
return dummy.next

reverse(start, len):
    prev = null
    cur = start
    tail = start
    repeat len times while cur != null:
        next = cur.next
        cur.next = prev
        prev = cur
        cur = next
    tail.next = cur
    return prev
```

The invariant is that before handling group `l`, `prev` is the last node of the already-processed prefix, groups `1..l-1` have the correct orientation, and the unprocessed suffix starts right after `prev`. Reversing a block only rewires links inside it, and `tail.next = cur` restores the connection to the suffix, so the list stays intact. Because `n` was counted first, a full group really contains `l` nodes and the bounded reversal cannot overrun; the final group is judged by its true size `left`, which is the only place where nominal and actual length can differ.

## Complexity

- **Time:** `O(n)` - one counting pass, then every node is visited a constant number of times.
- **Space:** `O(1)` - only a few pointers, no array copy.

## Edge cases

- Single node: no group is even, list unchanged.
- `[1,1,0,6]`: groups `1, 2, 1` - the second group is reversed, giving `[1,0,1,6]`.
- `[1,1,0,6,5]`: groups `1, 2, 2` - the last group is even and gets reversed, giving `[1,0,1,5,6]`.
- A leftover group whose nominal size is odd but actual size is even must still be reversed - parity comes from `left`.
- Forgetting `tail.next = cur` after a reversal silently drops the rest of the list.
- The reversal must stop after `l` nodes; the group boundary is not a null pointer.
