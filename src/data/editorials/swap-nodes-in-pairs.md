The list is built out of nodes, and only the links may change - values are off-limits. Swapping a pair therefore means redirecting three or four `next` pointers per pair, and getting one of them wrong either loses the tail or creates a cycle.

A dummy node in front of the head removes the special case "the first pair has no predecessor": every pair then has a `prev` node before it, including the first.

## Approach

Pointers involved in swapping `first -> second` after `prev`:

```text
before:  prev -> first -> second -> rest
after:   prev -> second -> first -> rest
```

The update order matters. Save `second` and the tail first, then relink:

1. `second = first.next`
2. `first.next = second.next`  (first now points at the tail)
3. `second.next = first`       (second points at first)
4. `prev.next = second`        (the pair is attached after prev)
5. `prev = first`              (the old first is the new pair's tail)

Advance `prev` to `first` and repeat. Stop when `prev.next` or `prev.next.next` is null - zero or one node left needs no swap.

The recursive form expresses the same idea: swap the first two nodes, then attach `swapPairs(rest)` after them. It is shorter to read but costs `O(n)` stack.

```text
dummy.next = head
prev = dummy
while prev.next != null and prev.next.next != null:
    first = prev.next
    second = first.next
    first.next = second.next
    second.next = first
    prev.next = second
    prev = first
return dummy.next
```

Invariant at the top of the loop: everything before `prev` is already fully swapped, and `prev` is the last node of that prefix. One iteration swaps exactly the next two nodes and moves `prev` to the end of the swapped pair, restoring the invariant. When fewer than two nodes remain there is nothing left to swap, and the list from `dummy.next` is the answer.

## Complexity

- **Time:** `O(n)` - each node is visited a constant number of times.
- **Space:** `O(1)` iterative (the dummy node is the only extra allocation); `O(n)` for the recursive variant.

## Edge cases

- Empty list: the loop condition fails immediately, `dummy.next` is null.
- One node: `prev.next.next` is null, nothing is swapped.
- Odd length (`[1,2,3]`): the first pair swaps and the last node stays put.
