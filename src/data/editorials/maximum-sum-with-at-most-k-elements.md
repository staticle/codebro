Pick at most $k$ elements from a matrix so that at most `limits[i]` come from row `i`, and maximize the sum. Values are non-negative and the matrix can hold $500 \times 500$ entries. The naive trap is to take the globally largest $k$ elements, which can exceed a row's limit, or to sort everything and sweep greedily without tracking the global cap of $k$.

## The key observation

Two facts simplify the problem. First, all values are non-negative, so taking more is never worse: an optimal selection takes exactly $\min(k, \sum limits)$ elements. Second, from row `i` only its `limits[i]` largest elements can ever be useful. So the problem reduces to: from this flattened candidate multiset, take the $k$ largest values. A min-heap capped at size $k$ computes that in one pass.

## Approach

- Keep a min-heap `pq` of at most `k` values.
- For each row: sort it ascending, then repeat `limits[i]` times: push the row's current maximum; if the heap now holds `k + 1` values, pop the smallest.
- After all rows, `pq` holds the $k$ largest candidates; return their sum.

```text
pq = empty min-heap
for row, limit in zip(grid, limits):
    sort row ascending
    repeat limit times:
        push pq, row.pop()      # the row's current maximum
        if size(pq) > k:
            pop pq              # discard the smallest
return sum(pq)
```

The invariant is that after every push/pop, `pq` contains the $k$ largest values among all candidates pushed so far - or all of them when fewer than $k$ exist. Pushing one value and, if the size exceeds $k$, discarding the smallest preserves exactly that property. At the end, any feasible selection uses at most $k$ candidates, so its sum is bounded by the sum of the $k$ largest candidates. The heap's own contents are themselves feasible: at most `limits[i]` per row by construction and at most $k$ in total. Hence the bound is attained and the sum is optimal.

## Complexity

- **Time:** $O(nm \log m)$ for sorting rows plus $O(nm \log k)$ for the heap operations.
- **Space:** $O(k)$ for the heap, plus the in-place sorts.

## Edge cases

- `k == 0`: the heap stays empty and the answer is 0.
- A row with `limits[i] == 0` contributes nothing.
- All zeros: the answer is 0 regardless of how many are taken.
- Duplicate values: the heap keeps copies independently, which is correct.
- Non-negativity is what makes "at most $k$" behave like "as many as possible"; if values could be negative, the selection would have to stop early, but the constraints exclude that.
