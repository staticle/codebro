The tree is given by `parents`, where `parents[i]` is node `i`'s parent and the root has `-1`. A walk records `0` when it steps down to a new child and `1` when it steps up to the parent; it must visit every node in that way, but it may stop at any node. Return the lexicographically smallest recording. Two traps: assuming the walk must return to the root (the trailing `1`s are optional), and concatenating the children's recordings in arbitrary order.

## The key observation

The complete walk of a subtree rooted at `i` (starting and ending at `i`) is `"0" + walk(child_1) + ... + walk(child_t) + "1"`, where each child walk is itself a complete subtree walk. These blocks are primitive balanced sequences - equal zeros and ones, starting at 0 and returning to it only at the end - and for such blocks lexicographic order agrees with the best concatenation order, so sorting the child strings ascending and joining them is optimal. Finally, the root's own `0` is not an operation (the root exists from the start), and since the pointer may stop anywhere, every trailing `1` is dropped.

## Approach

Build the children lists from `parents` (skipping the root's `-1`), recursively encode each subtree, sort the child results, and concatenate.

```text
dfs(i):
    t = []
    for j in children[i]:
        t.append(dfs(j))
    sort t ascending
    return "0" + join(t) + "1"

return dfs(0)[1:] with all trailing "1" removed
```

By induction `dfs(i)` is the smallest complete walk of subtree `i`: any such walk begins with the `0` of a child entry, visits whole child subtrees, and ends with the `1` back to `i`; the multiset of child blocks is fixed and the sorted order minimizes the concatenation. For the root, removing the leading `0` and the trailing `1`s leaves a valid recording (it ends at an ancestor, which is allowed) and is a prefix of any alternative, hence smallest.

## Complexity

- **Time:** $O(n^2 \log n)$ worst case - sorting and concatenating strings that can each be $O(n)$ long.
- **Space:** $O(n^2)$ worst case for the stored strings, plus $O(n)$ recursion depth.

## Edge cases

- A single node: `dfs` gives `"01"`, so the answer is the empty string.
- A chain: one child per node, the answer is `0` repeated `n-1` times.
- A star: every child block is `"01"` and the trimmed result ends at the last leaf.
- Identical child encodings: their relative order does not matter.
- Deep trees: recursion depth reaches `n`, which can exceed a default limit in some languages.
