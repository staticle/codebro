Given the `head` of a singly linked list, repeatedly delete every consecutive run of nodes whose values sum to zero until no such run remains, and return the head of the final list. Any valid final list is accepted. The list holds at most 1000 nodes, so a quadratic scan would pass, but the "repeatedly delete" framing is the trap: removing one run can join its neighbors and create a *new* zero-sum run across the gap, so a naive implementation has to restart after every deletion and is easy to get wrong.

## The key observation

Walk the list keeping a running prefix sum. A run from just after node `a` through node `b` sums to zero exactly when the prefix sum at `a` equals the prefix sum at `b`. So zero-sum runs are precisely the stretches between two nodes with equal prefix sums - and deleting them all is the same as keeping, for each prefix-sum value, only its **last** occurrence and linking straight to it.

## Approach

The reference solution (Java) does two passes over the list with a dummy node `dummy(0, head)` in front:

- Pass 1: start at `dummy` with `s = 0`, and for every node compute `s += cur.val`, then store `last[s] = cur`. Later occurrences overwrite earlier ones, so the map ends up holding the last node for each prefix sum.
- Pass 2: reset `s = 0` and `cur = dummy`. For each node, again `s += cur.val`, then set `cur.next = last[s].next` and advance `cur = cur.next`.

The second pass jumps over everything between `cur` and the last node sharing its prefix sum - exactly a zero-sum stretch - and repeats from there. It never revisits a skipped node, so one sweep is enough.

```text
dummy = Node(0, head)
last = {}
s = 0
cur = dummy
while cur != null:
    s += cur.val
    last[s] = cur
    cur = cur.next

s = 0
cur = dummy
while cur != null:
    s += cur.val
    cur.next = last[s].next
    cur = cur.next
return dummy.next
```

The invariant is that during pass 2, `cur` is a surviving node whose prefix sum is the running `s`, and after `cur.next = last[s].next` no node with prefix sum `s` remains after `cur`. Hence no zero-sum run survives: two remaining nodes with equal prefix sums would contradict that a later occurrence was kept. Conversely, only nodes strictly between equal prefix sums are skipped - runs that sum to zero and must disappear in any valid answer - so no nonzero-sum material is lost. The dummy node also lets a zero-sum run that starts at the head be removed like any other.

## Complexity

- **Time:** `O(n)` - two linear passes over at most `n` nodes, with `O(1)` expected hash-map operations.
- **Space:** `O(n)` - the map holds at most one entry per distinct prefix sum.

## Edge cases

- A single node - returned unchanged unless its value is zero, in which case the list becomes empty.
- A node with value zero - its prefix sum repeats immediately, so it is unlinked.
- The whole list sums to zero - the dummy's prefix repeats at the tail and every node is removed; `dummy.next` is `null`.
- Negative values - prefix sums are ordinary integers, so signs need no special handling.
- Overlapping zero-sum runs - the "last occurrence" rule resolves them in one pass, which is why multiple answers are possible.
