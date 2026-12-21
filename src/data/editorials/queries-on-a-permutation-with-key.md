Start with the permutation $P = [1,2,\dots,m]$. For each query value $v$, report its zero-based position in $P$, then move $v$ to the front. Return the positions in query order.

With $m \le 1000$ and at most $m$ queries, a direct simulation is at most $10^6$ elementary moves - small enough that no clever data structure is needed, even though a Fenwick tree over positions would give a logarithmic solution.

The naive trap is updating indices in place. Removing $v$ from position $j$ shifts everything after $j$ one place left, and inserting at the front shifts everything right again; a hand-rolled index patch easily forgets one of those. Another trap is confusing the value stored in $P$ with its position: $P$ holds values $1..m$, while the answer is a 0-based index.

## Approach

Keep $P$ as an ordinary list and let the list operations do the shifting:

```text
P = [1, 2, ..., m]
ans = []
for v in queries:
    j = index of v in P
    ans.append(j)
    remove P[j]
    insert v at front of P
return ans
```

The position is recorded before the mutation, so it reflects the permutation produced by the previous queries.

Maintain the invariant: at the start of each iteration $P$ is exactly the permutation obtained by applying all previous moves to $[1..m]$. It holds initially, and the iteration finds $j$, the required answer, then deletes $v$ and reinserts it at index 0 - the definition of moving it to the front. The other elements keep their relative order because a delete followed by a front insert is a stable move. Hence the invariant carries forward and every reported $j$ is correct.

## Complexity

- Time: $O(q \cdot m)$ - each query does an index search, a deletion and an insertion, each linear in $m$. With $m \le 1000$ this is trivial; a Fenwick tree would improve it to $O((m+q)\log m)$.
- Space: $O(m + q)$ for the permutation and the answer.

## Edge cases

- Query already at the front - answer 0, permutation unchanged.
- The same value queried twice - its position is small the second time because it was moved to the front.
- $m = 1$ - every answer is 0.
- $q = 1$ - a single position is reported.
- Values never queried keep their relative increasing order at the back.
