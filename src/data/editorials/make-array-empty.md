You have an array of distinct integers. Repeatedly: if the front element is the smallest remaining, remove it; otherwise move it to the back. Count the operations until the array is empty. With `n` up to `10^5`, simulating with a deque is `O(n^2)` in the worst case - a descending array rotates almost a full lap for every removal - so the trap is trusting the straightforward simulation.

## The key observation

Elements are removed in increasing value order, which is fixed in advance. So sort the values and look at their original positions `p_0, ..., p_{n-1}`. After removing `p_k`, the front of the array is the remaining element that follows `p_k` circularly. The cost of the next removal is the forward circular distance from there to `p_{k+1}` among the elements still present, plus one for the removal itself.

## Approach

Track removed positions with a Fenwick tree over `1..n`, so a prefix query counts how many elements up to a position are gone. Start with `ans = p_0 + 1`: rotate `p_0` times to bring the minimum forward, then remove it. For each consecutive pair `(i, j) = (p_k, p_{k+1})`, the raw index difference overstates the distance by the removed elements in between, so subtract `query(j+1) - query(i+1)`. When `i > j` the front wraps around, and one full lap of the remaining `n - k` elements must be added. Then mark `i` as removed.

```text
pos[value] = original index
sorted = values in increasing order
tree = Fenwick of zeros over 1..n
ans = pos[sorted[0]] + 1
for k from 0 to n-2:
    i = pos[sorted[k]]
    j = pos[sorted[k+1]]
    d = j - i - (query(j+1) - query(i+1))
    ans += d + (n - k if i > j else 0)
    update(i+1, +1)
return ans
```

Invariant: before iteration `k`, exactly the `k` smallest values have been removed, and the front is the successor of `p_{k-1}` among the remaining elements. The Fenwick-adjusted difference counts the remaining elements strictly after `i` up to `j`; adding `n - k` on a wrap completes the lap. Each iteration adds exactly the rotations needed plus the removal, and the base case handles reaching the minimum, so `ans` is the exact operation count.

## Complexity

- **Time:** `O(n log n)` - sorting plus `n` Fenwick queries and updates.
- **Space:** `O(n)` for the positions and the tree.

## Edge cases

- `n = 1`: `p_0 + 1 = 1` operation.
- Already increasing: every element is at the front when it is minimal, total `n`.
- Descending: every step wraps and pays a full lap.
- Negative values: sorting is the only thing that matters.
- The minimum at index `0`: `ans` starts at `1`.
