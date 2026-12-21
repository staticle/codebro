You are given a sorted linked list and must delete duplicate nodes so that each value appears exactly once, returning the (still sorted) head. Since the list is sorted, equal values are adjacent, so this is a local cleanup rather than a search.

The naive trap is to rebuild the list into a new one or to collect values in a set first - both use extra space and lose the point of the exercise. Another common bug is to advance `cur` after unlinking a duplicate, which skips the new `cur.next` and can leave a duplicate behind.

## The key observation

If `cur.val == cur.next.val`, the two nodes are duplicates, and keeping `cur` while bypassing `cur.next` is enough: `cur.next = cur.next.next`. The next node may be another copy of the same value, so `cur` must stay where it is and repeat the check. Only when the values differ is it safe to move on.

## Approach

The reference solution (Java) is a single walk with one pointer:

- `cur = head`.
- While `cur != null && cur.next != null`:
  - If `cur.val == cur.next.val`, set `cur.next = cur.next.next` (do not advance).
  - Otherwise `cur = cur.next`.
- Return `head`.

```text
cur = head
while cur != null and cur.next != null:
    if cur.val == cur.next.val:
        cur.next = cur.next.next
    else:
        cur = cur.next
return head
```

The head is never removed - the first occurrence of each value is always kept - so no dummy node is needed here, unlike the stricter variant that deletes whole runs.

Correctness: the invariant is that the prefix ending at `cur` has no duplicates and `cur` is its last node. If the next node repeats `cur`, unlinking it keeps the invariant and does not lose any distinct value (that value is still represented by `cur`); the loop then re-examines the new successor. If the next value differs, all copies of `cur.val` have been removed and advancing is safe. When `cur` reaches the tail or `null`, the whole list is deduplicated.

## Complexity

- **Time:** `O(n)` - each iteration either advances `cur` or removes a node; both are bounded by the list length.
- **Space:** `O(1)` - one pointer, and the removed nodes are simply unlinked.

## Edge cases

- Empty list - returns `null`.
- Single node - returned unchanged.
- All values equal - one node remains.
- Duplicates at the tail - the last unlink sets `cur.next` to `null` and the loop ends.
- Already distinct - the list is unchanged.
- Negative values - only equality matters.
