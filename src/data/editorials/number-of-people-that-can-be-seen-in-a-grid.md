Each person sees people in the same row to the right or the same column below, provided everyone strictly between is shorter than both ends. The grid is up to $400 \times 400$. Scanning right and down from every person until blocked is $O(mn(m+n))$ - around $1.3 \cdot 10^8$ steps at the limit - and the subtle trap is equal heights: someone exactly as tall blocks the view of anyone behind them. The reference factors the problem into a 1D visibility routine applied to every row and every column, achieving $O(mn)$.

## Approach

Write a helper `f(nums)` that returns, for each position in a line, how many people it can see to its right, using a monotonic stack scanned from right to left:

1. Pop every stack value strictly smaller than `nums[i]`, adding one visible person per pop.
2. If the stack is non-empty, its top is the nearest person at least as tall: count one more.
3. Pop all values equal to `nums[i]` - they are now blocked forever for anyone further left.
4. Push `nums[i]`.

Apply `f` to every row, then to every column, and add the column counts into the same answer matrix.

```text
f(nums):
    stk = []
    ans = [0] * len(nums)
    for i = n-1 down to 0:
        while stk not empty and top(stk) < nums[i]:
            pop(stk); ans[i] += 1
        if stk not empty:
            ans[i] += 1
        while stk not empty and top(stk) == nums[i]:
            pop(stk)
        push(stk, nums[i])
    return ans
```

Correctness: the stack holds the heights of people to the right of `i` that remain visible from `i` and from everyone further left, strictly decreasing from bottom to top. Anyone between `i` and a stack entry was popped earlier, hence shorter than the entry that blocked them, so nobody in between obstructs the view. Every strictly smaller entry is visible from `i` (it is taller than everything in between and shorter than `i`), and the first entry at least as tall is visible too. Entries equal to `nums[i]` are removed after being counted once because for any position left of `i`, person `i` is at least as tall as them and stands in between. Thus `f` counts exactly the visible people in that direction, and summing rows and columns counts each visible pair once - a pair cannot be both in the same row and the same column.

## Complexity

- **Time:** `O(mn)` - each cell is pushed and popped a constant number of times per row pass and per column pass.
- **Space:** `O(max(m,n))` for the stack and helper array, plus the `O(mn)` output.

## Edge cases

- One row or one column: the other pass only contributes zeros.
- Equal heights: only the nearest equal person is visible; farther equals are blocked.
- Strictly monotone line: each person sees only the immediate neighbor, which blocks everyone behind it.
- All heights 1: each person sees only the immediate neighbor in each direction.
- A tall person near the start of a line: sees everyone shorter up to the first equal-or-taller person.
