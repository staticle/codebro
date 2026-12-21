An operation picks the largest element of `nums` (leftmost if tied) and replaces it with the next strictly smaller value that appears in the array. Repeat until all elements are equal and return the number of operations. Values and the array length can both reach $5 \cdot 10^4$, and the number of operations can be billions, so simulating each operation is far too slow.

The naive trap is to maintain a sorted multiset and perform every reduction one by one - the count, not the sequence, is what matters. The tie-breaking rule about indices is a red herring: it decides which equal element moves, never how many moves happen.

## The key observation

Think of each element as having to walk down the distinct values of the array until it reaches the minimum. If an element currently sits at the $k$-th distinct value (with the minimum being the 0-th), it needs exactly one operation per level below it, so its total contribution is $k$. Summing over elements: an element contributes the number of distinct values strictly smaller than it, and duplicates share the same contribution.

## Approach

Sort `nums`. Then one pass over consecutive pairs `(a, b) = (nums[i-1], nums[i])`:

1. `cnt` counts how many distinct values have been seen before the current position; increment it whenever `b != a`, because `b` is a new, larger level.
2. `ans += cnt` for the current element.

```text
sort(nums)
ans = 0
cnt = 0
for i in 1..n-1:
    if nums[i] != nums[i-1]:
        cnt += 1
    ans += cnt
return ans
```

After sorting, an element's rank among distinct values is exactly `cnt` at the moment it is processed - the number of strict increases seen so far. Each element at rank $k$ must pass through all $k$ lower distinct values (an operation only ever moves an element to a value that is present), and the operation rule always allows the maximum to step to the next present value, so exactly $k$ operations are spent on it; summing gives the formula. The process is forced, so the count is both a lower bound and achievable.

As a check, `[5, 1, 3]` sorts to `[1, 3, 5]`: the pair `(1, 3)` raises `cnt` to 1 and adds 1, the pair `(3, 5)` raises it to 2 and adds 2, for a total of 3.

## Complexity

- **Time:** $O(n \log n)$ for the sort plus $O(n)$ for the pass.
- **Space:** $O(1)$ auxiliary beyond the array itself (the sort is in place).

## Edge cases

- All elements equal: `cnt` never increments and the answer is 0.
- One element: the loop is empty, answer 0.
- All distinct: the answer is $0 + 1 + \dots + (n-1)$.
- Many duplicates: each copy adds the same `cnt`.
- The minimum value: its `cnt` is 0, as it never moves.
