`nums` has even length. Each round Alice removes the current minimum, Bob removes the next minimum, then Bob appends his value to `arr` before Alice appends hers. Return `arr` when `nums` is empty. The constraints (`n <= 100`) make direct simulation fine, but the round structure has a simpler closed form worth noticing.

## The key observation

Within a round the two removed values are exactly the two smallest remaining ones, and the append order is fixed: the larger of the pair (Bob's) first, then the smaller (Alice's). So the game is just: sort `nums`, then swap each adjacent pair `(0,1), (2,3), ...`.

## Approach

The reference solution simulates with a min-heap. Push everything, then repeatedly pop `a` (Alice's pick), pop `b` (Bob's pick), and append `b` then `a`. The heap is what makes "minimum of the remaining multiset" cheap, and the simulation follows the statement literally.

```text
heap = min-heap containing nums
arr = []
while heap is not empty:
    a = pop(heap)
    b = pop(heap)
    arr.append(b)
    arr.append(a)
return arr
```

At the start of every round the heap contains exactly the multiset of remaining numbers, so its two pops are Alice's and Bob's removals in the required order. The appends `b, a` match Bob-then-Alice, and after the round the heap is the remaining multiset again. By induction over rounds, `arr` equals the game's result.

## Complexity

- **Time:** `O(n log n)` - `n` pushes and pops on a heap of size `n`; the sort-and-swap alternative is also `O(n log n)`.
- **Space:** `O(n)` for the heap and the result.

## Edge cases

- `n == 2`: returns `[max, min]`.
- Equal values: the order is still well defined, and two equal minima produce the same output either way.
- Already sorted input: each pair is swapped, e.g. `[1,2,3,4]` becomes `[2,1,4,3]`.
- The length is guaranteed even, so no round is left half-finished.
