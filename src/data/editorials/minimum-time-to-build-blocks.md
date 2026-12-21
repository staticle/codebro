Blocks must each be built by exactly one worker, and there is initially a single worker. A worker either builds one block and leaves, or splits into two workers at a cost of `split` time units; splits on different branches run in parallel, so simultaneous splits still cost `split` rather than double. The goal is the minimum time until every block is finished. The naive trap is simulating schedules or guessing a worker count: how much splitting is worthwhile depends on the block lengths, and the number of workers is not fixed in advance.

## The key observation

Any schedule is a binary tree whose leaves are blocks and whose internal nodes are splits. A block at depth `d` finishes at `t_i + d * split`: the `d` splits on its own path are sequential, while splits in other branches happen in parallel and never delay it. The makespan is therefore the maximum of `t_i + split * depth_i` over leaves, and the task is to choose an `n`-leaf binary tree minimizing that maximum.

## Approach

Build the tree bottom-up. The two smallest blocks should sit at the deepest leaves as siblings. Merging them into a single job costs `split + max(a, b)`: one split, then both build in parallel. With `a <= b` this is `b + split`. Push the merged job back into a min-heap and repeat; the last value is the answer. The reference does exactly this with a priority queue: pop the smallest, then pop the next smallest, push it plus `split`.

```text
heap = min-heap(blocks)
while heap.size() > 1:
    heap.pop()              # smaller of the two smallest
    b = heap.pop()          # larger of the two smallest
    heap.push(b + split)    # split once, then build both in parallel
return heap.pop()
```

Consider an optimal tree. Move the smallest block into a deepest leaf: its term becomes `t_min + d * split`, no larger than the block it replaced, and the displaced block moves to a shallower depth, so its term cannot grow either. Repeat with the second smallest into a sibling of that leaf. The two are now deepest siblings, and any tree containing them as siblings corresponds exactly to a tree over the merged job `b + split` with the same objective. Induction on the heap's remaining size shows the final value is optimal.

## Complexity

- **Time:** `O(n log n)` - `n - 1` merge rounds, each with a constant number of heap operations.
- **Space:** `O(n)` for the heap.

## Edge cases

- One block: the loop never runs and its build time is returned.
- Equal blocks: the result is `t + ceil(log2 n) * split`, the shallowest possible balanced tree.
- Very unequal blocks: the longest block ends up shallowest, which the greedy pairing produces.
- `split` much larger than every block: split only as much as needed to parallelize the long blocks.
- Up to 1000 blocks: the heap is comfortably fast.
