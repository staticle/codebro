Given a singly linked list and two positions `left <= right`, we must reverse only the nodes between those positions and return the list. Values may not be swapped - only the links. The naive trap is to reverse the segment and forget the two reconnections, which either drops the tail or leaves the segment's old first node pointing into the reversed part; `left = 1` is also the classic special case because there is no node before the segment.

A dummy node in front of the head removes that special case: every segment, including one starting at the head, now has a predecessor.

## Approach

Attach a dummy before `head`, then walk `pre` forward `left - 1` times so it sits just before the segment. Remember `p = pre` and `q = pre.next`: `q` is the segment's original first node, which will become its last after reversal. Reverse exactly `right - left + 1` nodes by repeatedly moving the next node to the front:

1. `t = cur.next` - save the remainder.
2. `cur.next = pre` - point the current node backwards.
3. `pre = cur`, `cur = t` - advance.

After the loop, `pre` is the segment's new head (the original `right`-th node) and `cur` is the first node after the segment. Reconnect with `p.next = pre` and `q.next = cur`, then return `dummy.next`.

```text
dummy.next = head
pre = dummy
repeat left - 1 times:
    pre = pre.next
p = pre
q = pre.next
cur = q
repeat right - left + 1 times:
    t = cur.next
    cur.next = pre
    pre = cur
    cur = t
p.next = pre
q.next = cur
return dummy.next
```

Invariant: at the start of each reversal step, `pre` is the head of the already reversed part (initially the node before the segment), `cur` is the first node not yet reversed, and the original first node `q` is the tail of the reversed part. Each iteration prepends `cur` to that reversed chain and moves `cur` one step forward, so after exactly `right - left + 1` iterations the entire segment is reversed. The two final assignments attach the reversed segment between its neighbours, and `q`, being the original first node, is now its tail and correctly points at `cur`. The dummy guarantees this works even when the segment starts at the head. The early return when the list has one node or `left == right` leaves the list untouched.

## Complexity

- **Time:** `O(n)` - a walk of at most `left - 1` nodes plus the segment, a single pass over the list.
- **Space:** `O(1)` - a fixed set of pointers and one dummy node.

## Edge cases

- A single node, or `left == right`: the early return hands back the original list.
- `left = 1`: the dummy is the predecessor, so the same code path works and `dummy.next` is the new head.
- `right = n`: `cur` becomes null and `q.next = null` terminates the list.
- Reversing the whole list: `p` is the dummy and `cur` is null, so `dummy.next` becomes the old tail and `q.next` terminates the list.
- Segment of length two: one iteration swaps the pair.
