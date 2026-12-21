Given the head of a linked list, remove every node that has a node with a strictly greater value anywhere to its right, and return the head of the result. The list can have $10^5$ nodes. The naive trap is rescanning the suffix for each node, which is $O(n^2)$, or reversing the list twice and rebuilding it - correct but more pointer surgery than necessary.

## The key observation

A node survives exactly when no later node is greater than it - that is, when it is a suffix maximum (with equality allowed, since only strictly greater values remove a node). Scanning left to right, maintain a stack of the survivors seen so far. When a new value `v` arrives, every stack top smaller than `v` now has a greater node to its right (`v` itself) and must be removed. After popping those, push `v`. The stack remains non-increasing and holds exactly the values that survive in the processed prefix, in their original order.

## Approach

The reference first flattens the list into a vector of values, computes the survivor stack, and then builds a fresh list from the stack in order - no reversal needed.

```text
nums = all node values, left to right
stk = []
for v in nums:
    while stk is not empty and stk.back() < v:
        stk.pop_back()
    stk.push_back(v)

dummy = new ListNode()
tail = dummy
for v in stk:
    tail.next = new ListNode(v)
    tail = tail.next
return dummy.next
```

The invariant is that after processing a prefix, `stk` contains, in order, precisely those values of the prefix with no greater value later in the prefix, and it is non-increasing. Popping a smaller top is justified because `v` is both greater and to its right. A top equal to `v` stays, since `v` is not strictly greater and equal values do not remove each other. Elements below the top are at least the old top, hence at least `v`, so they remain valid. At the end of the scan the stack is exactly the set of kept nodes in order, and rebuilding preserves that order.

## Complexity

- **Time:** $O(n)$ - each value is pushed once and popped at most once, plus one rebuild pass.
- **Space:** $O(n)$ - the value array, the stack, and the new list.

## Edge cases

- Single node - always kept.
- Strictly increasing list, e.g. `[1,2,3]` - only the last node survives.
- Non-increasing list, e.g. `[5,3,1]` - every node survives.
- All values equal - none is strictly greater than another, so all survive.
- Duplicates before a larger value, e.g. `[2,2,5]` - both `2`s are popped by `5`.
- Values are positive and bounded, but only relative order matters; no value arithmetic is performed.
