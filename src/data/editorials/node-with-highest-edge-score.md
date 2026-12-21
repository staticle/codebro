Every node of the graph has exactly one outgoing edge, so `edges[i]` is the single target of node `i`, and the edge score of a node `j` is the sum of every label `i` with `edges[i] == j`. Return the node with the highest score, breaking ties toward the smaller index. With `n` up to 10^5 a single pass computes all scores, but the largest possible score is about `n(n-1)/2 ≈ 5·10^9`, which overflows a 32-bit accumulator - a real trap in C++, Java and Go. The other trap is collecting incoming lists per node and sorting by score: `O(n log n)` work with fiddly tie-breaking for no benefit.

## The key observation

Only the target of the edge just processed changes its score. If `ans` is the best node so far, comparing the freshly updated `score[j]` against `score[ans]` immediately after `score[j] += i` is enough - no second scan or sort is needed. The tie rule is just the ordering "higher score first, then smaller index".

## Approach

- Allocate a 64-bit `score` array of length `n` and start with `ans = 0`.
- For each node `i` from `0` to `n-1`, let `j = edges[i]` and add `i` to `score[j]`.
- If `score[j]` is greater than `score[ans]`, or equal but `j < ans`, set `ans = j`.
- Return `ans`.

```text
score = [0] * n
ans = 0
for i in 0 .. n-1:
    j = edges[i]
    score[j] += i
    if score[j] > score[ans] or (score[j] == score[ans] and j < ans):
        ans = j
return ans
```

After each iteration `score` holds the incoming-label sums of the edges processed so far, and `ans` is optimal under the order above. Initially all scores are zero, so `ans = 0` is trivially best. Processing edge `i` raises only `score[j]`, so no other node's rank changes; re-checking `j` with the tie rule restores the invariant. When the loop ends every edge has contributed, so `ans` is the global optimum.

## Complexity

- **Time:** `O(n)` - one pass over `edges`, constant work per edge.
- **Space:** `O(n)` for the score array; the answer itself is `O(1)`.

## Edge cases

- Ties: `edges = [2,0,0,2]` gives score 3 for both 0 and 2, and 0 is smaller, so return 0.
- Large scores: use 64-bit integers; the sum of labels can exceed `2^31 - 1`.
- A node with no incoming edges keeps score 0 and wins only if every score is 0.
- `n = 2`: each node points at the other, both scores tie, and the tie rule returns 0.
- The score of node `0` can stay 0 even though `ans` starts there; a later node simply replaces it.
