Students in a circular queue face a stack of sandwiches. If the front student wants the top sandwich they take it; otherwise they rotate to the back. The process stops when nobody in the queue wants the top sandwich. With at most 100 students the naive simulation is safe on this input, but it is still the wrong model: a full rotation with no match can repeat forever, and a careless loop is `O(n^2)`. What matters is that rotations never change the stack, so the top sandwich is either wanted by someone or nobody will ever eat again.

## The key observation

Only the counts of the two preferences matter, not their order. The top sandwich can be served as long as at least one remaining student prefers its type - rotation eventually brings that student to the front. Once the count for the top type is zero, the top can never be taken, and the whole queue is stuck.

## Approach

1. Count how many students prefer each type.
2. Walk the sandwiches from the top of the stack.
3. If no student left prefers this type, return the number of students preferring the other type.
4. Otherwise consume one such student and continue.
5. If every sandwich is consumed, return 0.

```text
countStudents(students, sandwiches):
    cnt = [0, 0]
    for s in students:
        cnt[s] += 1
    for v in sandwiches:
        if cnt[v] == 0:
            return cnt[1 - v]
        cnt[v] -= 1
    return 0
```

The count array is the multiset of preferences still in the queue: each served sandwich removes exactly one matching student, and rotations remove none. When `cnt[v] == 0` for the top sandwich `v`, no sequence of rotations can put a willing student in front, so no further sandwich is ever eaten and the remaining students - all of the other type - are exactly `cnt[1 - v]`. When `cnt[v] > 0`, some student eventually reaches the front and takes it, so consuming it is never worse than any other choice; the greedy walk is optimal and order-independent.

## Complexity

- **Time:** `O(n)` - one pass to count, one pass over the sandwiches.
- **Space:** `O(1)` - two counters.

## Edge cases

- Every student is served: the sandwich loop finishes and returns 0.
- The first sandwich is unwanted by everyone: immediate return of `n`.
- All students share one preference and the sandwiches the other: nothing is served.
- Alternating preferences: counts decide, not order.
- The expression `cnt[1 - v]` relies on types being exactly 0 and 1, which the constraints guarantee.
