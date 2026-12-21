For each position we need how many later elements are strictly smaller. The direct scan is `O(n^2)`, which is too slow at `n = 10^5`. The values are small in range (`-10^4` to `10^4`), but a general solution is to compress them to ranks and maintain a frequency table over ranks as we walk from right to left - a Fenwick tree turns "how many seen elements have a smaller rank" into a prefix-sum query.

## Approach

Collect the distinct values, sort them, and map each value to a rank starting at `1`.

Process `nums` from right to left with a Fenwick tree (binary indexed tree) over ranks:

- Read `x`, the rank of `nums[i]`.
- Add `1` at rank `x` - the current element now exists to the right of everything earlier.
- Query the prefix sum up to `x - 1`: that counts already-seen elements with strictly smaller rank, which is the answer for position `i`.

Store answers at their original index (the C++ reference) or build the list reversed (the Python reference). The Fenwick tree supports point updates and prefix queries in `O(log n)` using the `x & -x` lowbit walk.

```text
alls = sorted(set(nums))
rank = {v: i+1 for i, v in enumerate(alls)}
tree = Fenwick(size = len(alls))
ans = array of length n
for i from n-1 down to 0:
    x = rank[nums[i]]
    tree.update(x, 1)
    ans[i] = tree.query(x - 1)
return ans
```

After processing positions `i+1 .. n-1`, the tree stores exactly the multiset of their ranks, so a prefix query counts how many of those values are at most a given rank. Querying `x - 1` excludes equal values, giving strictly smaller ones - duplicates correctly contribute zero to each other. Because every suffix is processed before its prefix and each element is inserted once, each `ans[i]` is exactly the required count, and writing it at index `i` preserves the original order. The Fenwick invariant is that `tree.query(r)` equals the sum of frequencies at ranks `1..r`, maintained by the lowbit update path.

## Complexity

- **Time:** `O(n log n)` - sorting the distinct values plus one update and one query per element.
- **Space:** `O(n)` for the ranks, the tree and the answers.

## Edge cases

- One element: the query returns `0`.
- All equal `[-1, -1]`: strict comparison excludes the duplicate, so both answers are `0`.
- Already increasing: every later element is larger, so all answers are `0`.
- Strictly decreasing: the answers are `n-1, n-2, ..., 0`.
- Negative values: rank compression removes any dependence on the sign.
- One very small value on the left: its answer is `n-1`, the largest possible.
