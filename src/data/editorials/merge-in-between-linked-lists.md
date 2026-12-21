Given `list1` of length $n$, `list2` of length $m$, and bounds $a \le b$, delete the nodes of `list1` at positions $a$ through $b$ inclusive and splice `list2` in their place, returning the head of the merged list. The constraints guarantee $1 \le a \le b < n-1$, so a node before the removed block and a node after it always exist. The naive trap is rebuilding the list, or tracking a `prev` pointer with an off-by-one while mutating - and forgetting that $b$ counts positions in the original list, not in the already-shortened one.

## Approach

1. Walk a pointer `p` from the head exactly $a - 1$ steps - it ends on the node just before position $a$ (the head itself when $a = 1$).
2. Walk a second pointer `q` from the head exactly $b$ steps - it ends on the last node to remove.
3. Set `p.next = list2`.
4. Walk `p` to the tail of `list2`.
5. Set `p.next = q.next`, the node after the removed block.
6. Detach the removed block with `q.next = null` and return `list1`'s head.

```text
p = q = list1
repeat a - 1 times: p = p.next
repeat b times:     q = q.next
p.next = list2
while p.next != null: p = p.next
p.next = q.next
q.next = null
return list1
```

After the two walks, $p$ is the node at index $a-1$ and $q$ the node at index $b$ in the original list - the reference's `while (--a > 0)` and `while (b-- > 0)` implement exactly those counts. Splicing `list2` after $p$ inserts every node of `list2` between the kept prefix and the kept suffix, and reconnecting the tail of `list2` to `q.next` preserves the suffix starting at index $b+1$. No other node's relative order changes, so the result is precisely `list1` with the block $[a, b]$ replaced. The final `q.next = null` is not needed for the returned list, but it detaches the discarded nodes instead of leaving them aliased behind `list2`'s tail.

## Complexity

- **Time:** $O(a + b + m) \le O(n + m)$ - each pointer walks its segment once.
- **Space:** $O(1)$ - only pointer variables, no copying.

## Edge cases

- $a = 1$: the removal starts at the second node; `p` stays at the head.
- $b = n - 2$: the suffix is just the last node.
- $a = b$: exactly one node is removed.
- `list2` with a single node: the tail walk stops immediately.
- Very long lists ($10^4$ nodes): the solution is iterative, so there is no stack risk.
- Node values can be large or negative: they are never read or compared, only pointers move.
