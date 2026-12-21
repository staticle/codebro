Distribute all bags among `k` children, keeping each bag whole, and minimize the largest load. With at most 8 bags and `k <= 8`, there are at most $8^8 \approx 1.7 \times 10^7$ assignments - small enough only if each is evaluated cheaply, and a naive recursion that recomputes the maximum at every leaf wastes a lot of that budget. The reference searches the assignment tree with two prunings, which makes these instances trivial in practice.

## Approach

Sort the bags in decreasing order, so the big, decision-heavy bags are placed first and bad branches hit the pruning early. Recurse over bags, keeping the current load `cnt[j]` of every child. For bag `i`, try each child `j`, but skip two kinds of branches:

- if `cnt[j] + cookies[i] >= ans`, the best this branch could ever be (loads only grow) is no better than the incumbent, so it cannot produce a strictly better answer;
- if `j > 0` and `cnt[j] == cnt[j-1]`, children `j` and `j-1` are interchangeable, so this assignment is a relabeling of one already explored.

After the last bag is assigned, the unfairness is `max(cnt)`; the first pruning guarantees every load stayed below `ans`, so the leaf always improves it.

```text
sort cookies descending
ans = INF
cnt[0 .. k-1] = 0

dfs(i):
    if i == n:
        ans = max(cnt)
        return
    for j = 0 .. k-1:
        if cnt[j] + cookies[i] >= ans: continue
        if j > 0 and cnt[j] == cnt[j-1]: continue
        cnt[j] += cookies[i]
        dfs(i + 1)
        cnt[j] -= cookies[i]

dfs(0)
return ans
```

The DFS visits every assignment except those explicitly pruned. The first pruning is safe because loads never decrease, so every completion of a branch with `cnt[j] + cookies[i] >= ans` has unfairness at least `ans`, which is already achieved. The second is safe because when two children have equal loads, swapping their names maps one assignment to the other with the same maximum. Hence an optimal assignment is still explored, and at the end `ans` is its unfairness.

## Complexity

- **Time:** $O(k^n)$ worst case ($n \le 8$), far less with pruning.
- **Space:** $O(n + k)$ for the recursion stack and the load array.

## Edge cases

- `k = n`: every child gets exactly one bag, so the answer is the largest bag.
- `k = 2`: the two-way partition is still exhaustive; pruning only helps.
- Duplicate bag sizes: harmless - the symmetry skip compares loads, not bags.
- One bag much larger than the rest: it is placed first, and every branch that receives it is bounded by its size.
- All bags equal: loads balance as evenly as the count allows.
- `ans` starts at infinity, so the first complete assignment always sets it.
