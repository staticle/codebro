One white blood cell must eliminate all strains; splitting costs `splitTime` and the two halves then work in parallel, while each strain occupies one cell for `timeReq[i]`. We want the minimum makespan. The trap is to think the elimination order matters and search permutations - it does not: only the shape of the split tree and which strain sits at which leaf matter.

## The key observation

Any strategy is a binary tree: a cell splits at a node (cost `splitTime`), and leaves eliminate one strain each. A strain at depth `d` finishes at `d * splitTime + timeReq[i]`, so the makespan is the maximum of that over leaves. In an optimal tree the two smallest strain times can be assumed to be the two deepest sibling leaves (exchange: moving a smaller time deeper and a larger time shallower never increases the maximum). Those siblings finish at `splitTime + a` and `splitTime + b` with `a <= b`, so their parent subtree finishes at `splitTime + b`; it behaves exactly like a single synthetic strain of time `b + splitTime`. Repeating this collapse is the greedy.

## Approach

- Heapify `timeReq`.
- While more than one value remains: pop the two smallest `a` and `b`, then push `b + splitTime`.
- Return the last remaining value.

```text
heapify(timeReq)
while size(timeReq) > 1:
    a = pop_min()
    b = pop_min()
    push(b + splitTime)
return timeReq[0]
```

The invariant is that the heap holds, for an optimal forest of subtrees covering the remaining strains, the time each subtree needs from its own start, where a value `v` means "this subtree finishes all its strains `v` time units after it starts". Pairing the two smallest is optimal by the sibling exchange above: their parent needs `max(a, b) + splitTime = b + splitTime`, which is no larger than the finish of any other pairing, and the collapsed value summarizes the subtree exactly because `a`'s leaf finishes earlier than `b`'s. By induction on the number of strains, the final value is the optimal makespan.

## Complexity

- **Time:** `O(n log n)` - `n - 1` rounds of heap operations.
- **Space:** `O(n)` for the heap (the input array is reused).

## Edge cases

- Two strains: one split, answer `splitTime + max(timeReq)`.
- Equal times: any pairing is symmetric.
- `splitTime` larger than every strain time: splitting still dominates for `n >= 2`.
- Large inputs: results reach about `10^14`, so use 64-bit integers.
