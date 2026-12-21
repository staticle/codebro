Given a linked list whose values may repeat, return a linked list holding the frequency of each distinct value, in any order. With up to `10^5` nodes and values up to `10^5`, the trap is quadratic counting - for each value, rescan the list - or sorting the values when the problem explicitly accepts any order.

## Approach

- One pass over the list, accumulating counts in a hash map: `cnt[value] += 1`.
- Allocate a dummy node and, for each count in the map, prepend a new node holding it: `dummy.next = new ListNode(count, dummy.next)`.
- Return `dummy.next`; prepending naturally produces the reversed - and perfectly acceptable - order.

```text
cnt = {}
for node in list:
    cnt[node.val] += 1
dummy = new ListNode()
for c in cnt.values():
    dummy.next = new ListNode(c, dummy.next)
return dummy.next
```

The first pass visits every node exactly once, so `cnt[v]` equals the true number of occurrences of `v` - the map is keyed by value, not position. The second pass emits exactly one node per distinct value, carrying that count, so the returned list has length equal to the number of distinct values and contains every frequency exactly once. Order is unspecified, so the reversed map order is as valid as any.

## Complexity

- **Time:** `O(n)` - two linear passes.
- **Space:** `O(k)` for the map and the result, where `k` is the number of distinct values.

## Edge cases

- One node: the answer is `[1]`.
- All values equal: a single node holding `n`.
- All values distinct: `n` nodes each holding `1`.
- Values up to `10^5`: an array can replace the hash map, but the map needs no bound.
- Large frequencies: a count fits in 32 bits for `n <= 10^5`.
- The returned list is built from fresh nodes; the input nodes are left untouched.
