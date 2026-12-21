Count pairs `i < j` with `nums1[i] - nums1[j] <= nums2[i] - nums2[j] + diff`. With $n$ up to $10^5$ there are about $5 \cdot 10^9$ pairs, so the quadratic scan is out. The inequality looks two-dimensional, but moving both arrays to one side reveals that only one derived value per index matters. The trap is to keep the pair condition as a two-array comparison and reach for something like sorting both arrays independently - the indices must stay in order.

## The key observation

Rearrange: `nums1[i] - nums2[i] <= nums1[j] - nums2[j] + diff`. Define $v_k = nums1[k] - nums2[k]$. A pair is valid exactly when $v_i \le v_j + diff$ with $i < j$. Scanning left to right, at position $j$ the question is "how many earlier values are at most $v_j + diff$" - a dynamic prefix-count query. A Fenwick tree answers it in logarithmic time, and the values are small: $v_k \in [-20000, 20000]$, so a fixed offset replaces coordinate compression.

## Approach

Keep a Fenwick tree over indices $v + 40000$ (the range $[20000, 60000]$). For each position, query the prefix up to $v + diff + 40000$ - the count of earlier valid partners - add it to the answer, then insert the current value.

```text
tree = Fenwick tree over 100000 slots
ans = 0
for (a, b) in zip(nums1, nums2):
    v = a - b
    ans += tree.prefix_count(v + diff + 40000)
    tree.add(v + 40000, 1)
return ans
```

After processing the first $t$ positions, the tree stores exactly $v_0, \ldots, v_{t-1}$ with multiplicities, so `prefix_count(x)` is the number of those values $\le x$. At position $j$ the query uses $x = v_j + diff$, so it counts exactly the $i < j$ with $v_i \le v_j + diff$ - the rearranged condition - and each pair is counted once, when its larger index is processed. The offset is a bijection, so it changes no comparison.

## Complexity

- **Time:** $O(n \log 10^5)$ - one query and one update per element.
- **Space:** $O(10^5)$ for the tree, independent of $n$.

## Edge cases

- Very large `diff`: every pair qualifies, answer $n(n-1)/2$ - about $5 \cdot 10^9$ for $n = 10^5$, so accumulate in 64 bits.
- Very negative `diff`: may leave no valid pair, answer 0.
- Equal derived values: counted when `diff >= 0`, not when `diff < 0`.
- Negative values: the offset keeps insertions in $[20000, 60000]$ and queries in $[10000, 70000]$.
- `n = 2`: exactly one pair is examined.
- Query index is never 0 or negative here, but a prefix routine that handles 0 safely costs nothing.
