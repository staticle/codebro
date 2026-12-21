Swap the values of the `k`-th node from the front and the `k`-th node from the back of a singly linked list, and return the head. With `k` up to $n = 10^5$, materializing the list in an array works but wastes $O(n)$ space; the naive trap is two separate traversals when one extra pointer suffices.

## The key observation

The `k`-th node from the end is at position `n-k+1` from the front. If a leading pointer is `k-1` steps ahead of a trailing pointer, then when the leading pointer reaches the tail the trailing one is exactly `k-1` behind it - the `k`-th from the end.

## Approach

- Walk `fast` `k-1` steps from the head: it lands on the `k`-th node from the front; save it as `p`.
- Set `slow = head` and advance both until `fast` is the last node: `fast` has taken `n-k` further steps, so `slow` sits at position `1 + (n-k) = n-k+1`, the `k`-th from the end; save it as `q`.
- Swap `p.val` and `q.val`, then return the head.

```text
fast = head
repeat k-1 times: fast = fast.next
p = fast
slow = head
while fast.next != null:
    fast = fast.next
    slow = slow.next
q = slow
swap(p.val, q.val)
return head
```

After the first loop `fast` is at 0-indexed position `k-1`, the `k`-th node from the start. In the second loop the two pointers advance in lockstep; when `fast` reaches the last node (index `n-1`), `slow` has advanced `n-k` times from index 0 to index `n-k`, whose distance to the end is `(n-1) - (n-k) = k-1` - the `k`-th node from the end. Both targets are located exactly, so exchanging their values performs the requested swap while node identities, links and the head stay untouched.

## Complexity

- **Time:** $O(n)$ - `k-1` steps plus at most `n` steps.
- **Space:** $O(1)$ - three pointers and one temporary value.

## Edge cases

- `k = 1`: swaps the head with the tail.
- `k = n`: swaps the tail with the head; the second loop never runs.
- `k = (n+1)/2` for odd `n`: `p` and `q` are the same node and the swap is a no-op.
- `n = 1`: a single node, unchanged.
- Duplicate values: irrelevant, the swap is positional.
