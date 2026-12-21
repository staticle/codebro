Swaps are allowed between specific pairs of indices, any number of times, and you want the smallest Hamming distance between the resulting `source` and `target`. With up to $10^5$ indices and $10^5$ allowed pairs, the naive trap is to simulate swaps or to handle each pair in isolation: swaps compose, so an index can exchange values with any other index reachable through a chain of allowed pairs, and a per-pair view misses that.

## The key observation

The allowed swaps form an undirected graph on indices. Repeated swaps along a path let you move a value from one endpoint to the other, and a spanning tree of a component lets you realize any permutation of the values inside that component. So within each connected component, the multiset of `source` values can be rearranged arbitrarily; nothing crosses between components. The problem reduces to, per component, matching as many `target` values as possible against the component's source multiset.

## Approach

- Build a disjoint-set union (DSU) over the $n$ indices and union the two endpoints of every allowed swap.
- For each index $i$, add `source[i]` to a per-root frequency map: `cnt[find(i)][source[i]] += 1`.
- For each index $i$, take the root $r = find(i)$ and decrement `cnt[r][target[i]]`.
- If the decremented count becomes negative, no copy of that target value remained, so this position cannot be fixed; add 1 to the answer.
- Return the answer.

```text
p = [0, 1, ..., n-1]                  # DSU parent
for (a, b) in allowedSwaps:
    p[find(a)] = find(b)

cnt = map from root to (value -> count)
for i in 0 .. n-1:
    cnt[find(i)][source[i]] += 1

ans = 0
for i in 0 .. n-1:
    r = find(i)
    cnt[r][target[i]] -= 1
    if cnt[r][target[i]] < 0:
        ans += 1
return ans
```

Each component is handled independently because `find` maps every index to exactly one root. For a fixed component, the frequency map starts as the multiset of source values. Processing each target value decrements the count when a matching source value exists; a negative count means that value was requested more often than it exists, and each such request is one unavoidable mismatch. Since all source values in the component are interchangeable at every position of the component, matching a target value whenever a copy is available is never worse than saving that copy for a later position - the copies are identical. So the number of unmatched requests is exactly the minimum Hamming distance for that component, and summing over components is optimal. Values cannot leave their component, so no better assignment exists.

## Complexity

- **Time:** $O(n \alpha(n))$ for the unions and finds, plus expected $O(n)$ for the hash-map updates, where $\alpha$ is the inverse Ackermann function.
- **Space:** $O(n)$ for the DSU and up to $O(n)$ entries in the frequency maps.

## Edge cases

- No allowed swaps: each component is a single index, so the answer is just the number of positions where `source[i] != target[i]`.
- Duplicate values: the multiset counts them, so several positions can match the same value.
- A swap pair repeated or forming a cycle: DSU unions are idempotent.
- A target value that never appears in its component: every occurrence counts as a mismatch.
- Component of size 1: it matches only if its single source value equals its target value.
- Everything matchable: the answer is 0.
