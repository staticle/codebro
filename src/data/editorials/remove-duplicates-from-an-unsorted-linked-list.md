Given the head of an unsorted singly linked list, delete every node whose value occurs more than once - not just the extra copies, but all copies - and return the resulting list. The list can have $10^5$ nodes, and values are between 1 and $10^5$.

The naive trap is to compare every node with every other node, which is $O(n^2)$, or to copy the sorted-list solution and remove only later duplicates. The sorted-list trick fails here because equal values are not adjacent, and the requirement is to remove all of them, not keep one.

## Approach

The reference does two passes.

1. First pass: walk the list and count each value in a hash map.
2. Second pass: walk again while keeping `prev`, the last node known to stay. Use a dummy node in front of the head so deleting the original head needs no special case.
3. For each node, if its count is greater than one, splice it out with `prev.next = cur.next`; otherwise advance `prev` to it. Advance `cur` in both cases.

```text
cnt = {}
for cur in list: cnt[cur.val] += 1
dummy.next = head
prev = dummy
cur = head
while cur:
    if cnt[cur.val] > 1:
        prev.next = cur.next
    else:
        prev = cur
    cur = cur.next
return dummy.next
```

The first pass records the true total count of each value, because it visits every node exactly once. In the second pass, `prev` is always the last node that has been kept, and everything before it is exactly the prefix of the original list whose values are unique. A node is kept iff its count is one, and splicing removes the others without disturbing the order of the survivors. When the walk ends, `dummy.next` is the filtered list; if every value was duplicated it is null, the correct empty list.

## Complexity

- **Time:** $O(n)$ - two passes over the list, with expected $O(1)$ hash-map operations.
- **Space:** $O(n)$ - one count per distinct value (values are bounded by $10^5$, so a direct array works too).

## Edge cases

- All values duplicated: the result is empty and `dummy.next` is null.
- The head is duplicated: the dummy node lets the head be removed like any other node.
- No duplicates: the list is returned unchanged.
- A single node: its count is one, so it survives.
- Values appearing three or more times: removed entirely, not reduced to one copy.
- The dummy's value never matters; it is never returned.
