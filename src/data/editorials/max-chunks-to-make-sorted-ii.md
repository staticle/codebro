We must cut `arr` into the largest number of contiguous chunks such that sorting each chunk and concatenating them yields the fully sorted array. The array may contain duplicates, so comparing a prefix maximum against the next element is not enough: a value equal to the current maximum could still belong to a later chunk. The naive traps are sorting a copy and cutting whenever the prefix matches it (correct but `O(n log n)` and easy to get wrong with duplicates) or greedily cutting whenever the prefix looks sorted, which merges valid chunks incorrectly. The reference solution keeps a monotonic stack of chunk maxima.

## The key observation

A cut after position `i` is valid exactly when every element in the prefix is at most every element in the suffix, i.e. `max(prefix) <= min(suffix)`. Scanning left to right, we can maintain the finest partition consistent with that rule. Each chunk is represented by its maximum. If the maxima are increasing, the chunks could be sorted independently, so each is a candidate cut. When a small element arrives, it proves that the chunks before it whose maxima exceed it cannot be separated from it - they must merge into one chunk.

## Approach

- Start with an empty stack.
- For each value `v`, if the stack is empty or `v >= top`, `v` starts a new chunk; push `v`.
- Otherwise `v` belongs to the last chunk: pop its maximum `mx`, keep popping while the new top is greater than `v` (those chunks must merge too), and push `mx` back as the maximum of the merged chunk.
- The stack size is the answer.

```text
stk = []
for v in arr:
    if stk is empty or v >= stk.top:
        stk.push(v)
    else:
        mx = stk.pop()
        while stk is not empty and stk.top > v:
            stk.pop()
        stk.push(mx)
return stk.size
```

Invariant: after processing a prefix, the stack holds the maxima of the finest partition of that prefix whose chunks can be independently sorted into the global order, and those maxima are strictly increasing. Pushing a larger value respects the invariant because it cannot need anything from earlier chunks. On a smaller value, every chunk with maximum above `v` contains an element that must end up after `v`, so no cut between it and `v` is valid; merging exactly those chunks and keeping the largest maximum restores the invariant. At the end no forced merge remains, so each stack entry is one valid chunk and the count is maximal.

## Complexity

- **Time:** `O(n)` - every value is pushed once and popped at most once.
- **Space:** `O(n)` for the stack.

## Edge cases

- Already sorted (including duplicates like `[1,1,2]`): every value starts a chunk, answer `n`.
- Strictly decreasing `[5,4,3,2,1]`: everything merges into one chunk, answer 1.
- Equal values: `v >= top` starts a new chunk, which is safe because equal elements are interchangeable when sorting.
- `[2,1,3,4,4]`: the `2,1` pair merges into one chunk with maximum 2, then `3`, `4`, `4` each stand alone - four chunks.
