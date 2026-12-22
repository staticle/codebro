Given the head of a singly linked list, return an array of all node values in reverse order, from tail to head. The list can hold up to 10000 nodes. The naive trap is trying to walk the list backwards: singly linked nodes only point forward, so the values must be buffered somewhere before they are emitted in reverse. A recursive solution is also tempting, but 10000 frames of recursion is a real stack-overflow risk in several of the supported languages.

## Approach

One forward pass that appends each value to a growable buffer, followed by a reversal of the buffer. The Java reference uses a `Deque` as an explicit stack (`push` while walking, `pop` into the result array); the C++ and Go references append to a `vector`/slice and then call `reverse`/swap ends. All three are the same algorithm: collect head-to-tail, then flip.

```text
values = empty list
node = head
while node != null:
    values.append(node.val)
    node = node.next
reverse(values)
return values
```

## Correctness

The walk visits each node exactly once, in head-to-tail order, so `values` is the list's sequence. Reversing a sequence is an involution that maps position `p` to `n - 1 - p`, so the result is exactly the tail-to-head sequence, with every value appearing once. No node is read twice and none is skipped, since the loop stops precisely when `node` becomes null.

## Complexity

- **Time:** `O(n)` - one traversal plus one reversal, each linear.
- **Space:** `O(n)` - the buffer holds every value, and in Java the deque holds boxed integers; the output array is required by the return type anyway.

## Edge cases

- Empty list (`head = null`): the loop never runs, the result is an empty array.
- A single node: the result is that one value.
- Duplicate values: they are preserved, only the order flips.
- Very long lists: an iterative buffer avoids the recursion-depth problem; 10000 nodes is fine for a loop.
- Values can be negative - nothing depends on their sign.
