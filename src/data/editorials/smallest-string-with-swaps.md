Given a string and pairs of indices that may be swapped any number of times, return the lexicographically smallest reachable string. The naive trap is to simulate swaps or greedily bubble characters: what matters is the structure of the swap graph, not any particular sequence of exchanges.

## The key observation

View indices as vertices and pairs as undirected edges. Swaps along a path exchange characters between the endpoints, and edge transpositions generate every permutation of a connected component. So the multiset of characters inside each component is fixed, and any arrangement of it is reachable. The smallest string places each component's characters in ascending order at its indices in ascending order.

## Approach

Union-find over the `n` indices, unioning every pair. Bucket each character `s[i]` under `find(i)`. Sort every bucket descending so that popping from the end yields ascending characters. Walk the indices `0 .. n-1` and pop one character from the bucket of `find(i)` into the answer.

```text
p = [0 .. n-1]
for (a, b) in pairs:
    p[find(a)] = find(b)
buckets = map root -> list of characters
for i in 0 .. n-1:
    buckets[find(i)].append(s[i])
for each bucket:
    sort descending
ans = []
for i in 0 .. n-1:
    ans.append(buckets[find(i)].pop())
return join(ans)
```

Inside a component, swapping two vertices joined by an edge is one allowed move, and composing such swaps along a spanning tree realizes any permutation of the component - so exactly the component's multiset is available at its positions. Filling positions left to right with each component's smallest remaining character is lexicographically optimal: any other assignment differs first at some position where it places a larger character, and the smallest choice at the earliest position always wins.

## Complexity

- **Time:** `O((n + p) * alpha(n) + n log n)` - unions are near-constant amortized, and sorting the buckets totals at most `O(n log n)`.
- **Space:** `O(n)` for the parent array, buckets and answer.

## Edge cases

- No pairs: every component is a singleton and the string is unchanged.
- All indices connected: the whole string is sorted.
- Repeated characters across a component: the multiset handles them.
- `n = 1`: returns the string.
- A pair may repeat; unioning it again is a no-op.
