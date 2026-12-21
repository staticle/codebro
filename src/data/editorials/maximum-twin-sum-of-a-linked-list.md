The list has an even number of nodes $n$, and the twin of node $i$ is node $n-1-i$. Twin sums pair the first half with the second half in reverse order, and we need the largest such pair sum. With up to $10^5$ nodes, the naive approach - for each node, walking forward to its twin - is $O(n^2)$ and too slow. A second trap is mutating the list while searching for the middle without a plan: if you reverse a half in place you must be careful to still pair the right nodes.

## The key observation

The pairs are exactly `(vals[i], vals[n-1-i])` for `i` in the first half. Once the node values are in an array, finding the maximum pair sum is a single two-pointer sweep - no nested search, no hashing, just index arithmetic.

## Approach

The reference solution (Java) walks the list once and collects every value into a list:

- `s = []`, then for each node append its value.
- For `i` from `0` to `n/2 - 1`, update `ans = max(ans, s[i] + s[n-1-i])`.
- Return `ans`.

```text
vals = []
cur = head
while cur != null:
    vals.append(cur.val)
    cur = cur.next
ans = 0
n = len(vals)
for i in 0 .. n/2 - 1:
    ans = max(ans, vals[i] + vals[n - 1 - i])
return ans
```

The invariant is that `vals[i]` is the value of the $i$-th node from the front, so `vals[n-1-i]` is exactly its twin. The loop visits every twin pair once and only once, because pairs are indexed by the first half and no node has more than one twin. `ans` is the maximum over all pairs, which is the definition of the maximum twin sum.

An $O(1)$-space variant exists: find the middle with slow/fast pointers, reverse the second half, walk the two halves together taking pair sums, then restore the list if needed. The reference trades that space for clarity; the array version is $O(n)$ extra memory but has no pointer surgery to get wrong.

## Complexity

- **Time:** $O(n)$ - one walk to collect values and one half-walk to pair them.
- **Space:** $O(n)$ for the collected values.

## Edge cases

- Two nodes: one pair, `head.val + head.next.val`, returned directly.
- All values equal: every twin sum is the same, `ans` is that sum.
- Large values: $10^5 + 10^5$ fits comfortably in a 32-bit integer.
- The middle nodes never exist as a lone node: `n` is even, so every node has exactly one twin.
