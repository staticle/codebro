The array `nums` contains up to 10^5 distinct values and the linked list up to 10^5 nodes; every node whose value appears in `nums` has to be removed, and the head of the remaining list is returned. The value range is bounded by 10^5 as well, so membership can be answered in constant time after one pass. Two details are easy to get wrong: the original head may itself be removed, so the returned head is not necessarily the input head, and after deleting a node the cursor must not advance - otherwise runs of consecutive removable nodes leave every second one behind. The naive version scans `nums` for every node, O(nodes * nums), which is 10^10 comparisons at the limits.

## Approach

Put every value of `nums` into a hash set, prepend a dummy node before `head`, and walk with a `pre` pointer:

- If `pre.next` holds a blocked value, unlink it with `pre.next = pre.next.next` and stay at `pre`, because the new `pre.next` has not been examined yet.
- Otherwise advance `pre` to `pre.next`.

The dummy node gives the real head the same predecessor treatment as every other node, so no special case is needed, and returning `dummy.next` returns the new head.

```text
blocked = set(nums)
dummy = Node(0, head)
pre = dummy
while pre.next != null:
    if pre.next.val in blocked:
        pre.next = pre.next.next
    else:
        pre = pre.next
return dummy.next
```

At the top of every iteration, all nodes before `pre.next` are kept nodes whose values are not in `blocked`, and `pre.next` is the first node not yet decided (or null). A deletion removes exactly that node and changes nothing before it, so the invariant is restored with `pre` unchanged; an advancement keeps a node and moves the boundary one step right. The list order is never altered, and when `pre.next` becomes null every remaining node has been accepted. Hence `dummy.next` is exactly the original list with all blocked values removed.

## Complexity

- **Time:** `O(m + n)` - one pass to build the set (`m = nums.length`) and one pass over the list (`n` nodes), each with expected O(1) membership.
- **Space:** `O(m)` for the set (a boolean array over the value range would also work, at O(max value) space).

## Edge cases

- The head is blocked: the dummy node handles it, e.g. `nums = [1]`, list `1 -> 2 -> ...`.
- Consecutive blocked nodes: staying on `pre` removes them all.
- Nothing matches: the list is returned unchanged.
- Duplicate values in the list: each node is tested independently.
- `nums` contains values that never appear in the list: no effect.
- A single-node list: the constraints guarantee at least one node is not blocked, so the result is never empty.
