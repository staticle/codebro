Count index pairs $i < j$ whose XOR lies in $[low, high]$, with up to $2 \cdot 10^4$ values below $2^{15}$. Checking all pairs is $O(n^2)$, around $2 \cdot 10^8$ operations - too slow. The reference counts pairs whose XOR is below a limit with a binary trie, then subtracts two such counts.

## Approach

Build a bitwise trie of the values inserted so far, one level per bit from $15$ down to $0$, each node storing how many values pass through it. Then `query(x, limit)` returns how many inserted $y$ satisfy $x \oplus y < limit$: walk the bits from high to low, tracking the node whose values match $x \oplus y$ on all bits above the current one exactly as `limit` does.

- If the current bit of `limit` is $1$: every $y$ in the child matching $x$'s bit produces XOR bit $0$, which is already strictly smaller than the limit's $1$ regardless of lower bits - add that child's count. Values in the opposite child keep matching, so descend there.
- If the bit is $0$: only the child matching $x$'s bit can stay below, so descend there.
- If a node is missing, stop.

Values that match `limit` exactly are never added, so the query is strict. Then for each $x$ in input order:

```text
ans = 0, trie = empty
for x in nums:
    ans += query(trie, x, high + 1) - query(trie, x, low)
    insert(trie, x)
return ans
```

Inserting after querying means the trie holds only earlier elements, so each unordered pair is counted once, at its later index.

In `query`, the descended node always contains exactly the values whose XOR with $x$ matches `limit` on the processed prefix, and the accumulated sum counts values already known to be strictly smaller. A $1$ bit splits the remaining values into those with XOR bit $0$ (all smaller, all counted) and those with bit $1$ (continue); a $0$ bit discards the XOR-bit-$1$ group. At the end the remaining values equal `limit` and are correctly excluded. Hence the difference counts XORs in $[low, high+1)$, which is exactly the range asked for.

Every value is below $2^{15}$, so bits $15 \dots 0$ cover all of them; the top bit is always $0$, which is harmless.

## Complexity

- **Time:** $O(n \cdot 16)$ - two queries and one insert of 16 steps per value.
- **Space:** $O(n \cdot 16)$ trie nodes in the worst case.

## Edge cases

- $n = 1$: no pairs, answer `0`.
- Duplicate values: XOR $0$, and the trie counts duplicates in its node counts.
- `low = high`: only pairs with that exact XOR count.
- Very small or very large ranges: the two prefix counts handle them without special branches.
- A pair whose XOR is exactly `high`: counted because the upper query uses `high + 1`.
