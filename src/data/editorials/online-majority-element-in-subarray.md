We need a data structure over a fixed array that answers many queries: given `left`, `right` and `threshold`, return a value occurring at least `threshold` times in `arr[left..right]`, or `-1`. The guarantee $2 \cdot \text{threshold} > \text{right} - \text{left} + 1$ is the whole problem: any qualifying value is a strict majority of the range. The naive trap is scanning the range per query (up to $2 \cdot 10^4$ elements times $10^4$ queries) or checking every distinct value; the guarantee means there is at most one possible answer, so we only need to find and verify one candidate.

## The key observation

At most one value can occur more than half the time. So the task splits in two: obtain a majority candidate for the range, then count its exact occurrences.

## Approach

- Build a segment tree over `arr`. Each node stores a pair `(candidate, balance)` produced by the Boyer-Moore merge:
  - same candidates: balances add;
  - different candidates: the larger balance wins, reduced by the smaller.
- A range query combines the covered nodes with the same merge, yielding the only possible strict majority of `arr[left..right]`.
- Build a dictionary `value -> sorted list of indices`.
- To verify candidate `x`, binary search for `left` and `right + 1` in that list; the index difference is the occurrence count. Return `x` when it is at least `threshold`, otherwise `-1`.

```text
merge((x1, c1), (x2, c2)):
    if x1 == x2: return (x1, c1 + c2)
    if c1 >= c2: return (x1, c1 - c2)
    return (x2, c2 - c1)

build tree where leaf value v is (v, 1)
query(left, right): merge node pairs covering the range

on query(left, right, threshold):
    x = query(left, right).candidate
    positions = index[x]
    count = lower_bound(positions, right + 1) - lower_bound(positions, left)
    return x if count >= threshold else -1
```

The merge is the usual cancellation of equal pairs: the multiset of a node can be reduced, by repeatedly deleting two distinct values, to `balance` copies of `candidate`. Cancellation never deletes a strict majority: if `v` occurs more than half the elements, it cannot be fully paired off with other values, so the surviving candidate is `v`. Since `threshold` is more than half the range, any valid answer is a strict majority and must equal the segment-tree candidate. The binary searches then count `x` exactly, so we return it precisely when it is valid; if `x` fails, no other value can succeed.

## Complexity

- **Time:** $O(n)$ to build the tree and index, $O(\log n)$ per query for the tree plus $O(\log n)$ for the two binary searches.
- **Space:** $O(n)$ for the tree and the position lists.

## Edge cases

- `left == right`: `threshold` can only be 1, and the single value is returned.
- All values equal: the root balance is the range length and verification succeeds.
- Merging equal balances of different candidates gives balance 0; the stale candidate is harmless because it still comes from the range and is verified anyway.
- Values are bounded by $2 \cdot 10^4$, so position arrays work as well as a hash map.
- Many duplicates of one value: the sorted index list counts them inclusively through the two binary searches.
