A singly linked list holds the bits of a binary number, most significant bit at the head, and the task is to return its decimal value. The list is non-empty and has at most 30 nodes, so the number fits comfortably in a 32-bit integer. The naive trap is two passes - first count the nodes, then multiply each bit by `2^position` - which is easy to get off by one, or converting to a string and calling a library parser, which allocates memory for no reason. The clean single-pass method is Horner's rule: read the bits left to right, shifting the accumulated value each time.

## Approach

1. Start with `ans = 0`.
2. Walk the list from `head`. For each node, update `ans = (ans << 1) | node.val`.
3. When the walk ends, return `ans`.

```text
ans = 0
node = head
while node is not null:
    ans = (ans << 1) | node.val
    node = node.next
return ans
```

The loop maintains a simple invariant: after consuming a prefix of the list, `ans` equals the decimal value of that prefix interpreted as a binary number. For the empty prefix it is `0`, which is correct. Appending a bit `b` to a binary number multiplies the current value by two and adds `b` - exactly `(ans << 1) | b` - so the invariant survives each node. When every node is consumed, the prefix is the whole number, and the result is the requested decimal value. Left-to-right processing matches the head being the most significant bit; no length or powers are needed.

## Complexity

- **Time:** `O(n)` - one constant-time step per node.
- **Space:** `O(1)` - a single accumulator, no recursion or extra list.

## Edge cases

- A single `0` node: returns `0`.
- A single `1` node: returns `1`.
- Leading zeros such as `[0,0,1]`: shifting zeros keeps the value `0` until the `1` arrives, giving `1`.
- All zeros: returns `0` regardless of length.
- All ones with 30 nodes: returns `2^30 - 1 = 1073741823`, which still fits a signed 32-bit integer.
- The maximum length of 30 is exactly why the shift approach is safe: the value never exceeds `2^30 - 1`.
- An empty list is excluded by the constraints, and the loop would naturally return `0` anyway.
