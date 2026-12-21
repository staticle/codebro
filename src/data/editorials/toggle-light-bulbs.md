Each appearance of a bulb number toggles that bulb, so a bulb ends up on exactly when it appears an odd number of times. With at most 100 bulbs and at most 100 entries in `bulbs`, the trap is overcomplicating the task: sorting to find duplicates, or simulating a set of currently-on numbers with insertions and deletions. The reference reduces everything to per-bulb parity in a fixed array.

## Approach

Allocate a 101-entry array `st` indexed by bulb number. For each element `x` of `bulbs`, do `st[x] ^= 1`, which flips that bulb's parity bit. Finally scan indices 1 through 100 in ascending order and collect every `i` with `st[i] == 1`. Because the scan runs in the output order, the result is sorted with no separate sorting step and no set machinery.

```text
st = [0] * 101
for x in bulbs:
    st[x] ^= 1
return [i for i in 1..100 if st[i] == 1]
```

Correctness: toggling is XOR with 1, and the final state of bulb `b` is the XOR of its toggles, which equals the parity of the number of times `b` appears in `bulbs` - precisely the "on" condition, since a bulb starts off and flips state on each appearance. Index 0 is never touched because bulb numbers are at least 1, and scanning the array in ascending index order yields ascending output, so the list is sorted by construction rather than by a sort call.

## Complexity

- **Time:** $O(n + 100)$ - one pass over the input plus a fixed-size scan.
- **Space:** $O(100) = O(1)$ auxiliary.

## Edge cases

- Every bulb appears an even number of times, e.g. `[100, 100]`: the answer is the empty list.
- A single appearance: that bulb is on and is the whole answer.
- Values are bounded to 1..100, so the fixed array needs no bounds checks and no hashing.
- Duplicates cancel pairwise; only an odd leftover stays on.
- The output must be ascending, which the index-order scan guarantees for free.
