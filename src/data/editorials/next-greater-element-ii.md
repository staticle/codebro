The next-greater-element task on a circular array: after the last element the search continues at the first. For each index, the answer is the first strictly greater value in that circular order, or `-1`. A per-index scan of up to $n-1$ successors is $O(n^2)$, which at $n = 10^4$ is borderline; the monotonic stack is $O(n)$. The traps are forgetting the wrap-around and popping with `<` instead of `<=`, which is wrong once duplicates exist - an equal value is not greater.

## Approach

Pretend the array is doubled and scan it from right to left:

- Iterate `i` from `2n - 1` down to `0` and set `j = i % n`.
- Maintain a monotonic stack of values, popping while the top is `<= nums[j]`.
- If the stack is non-empty afterwards, its top is the next greater value for `nums[j]`; assign it.
- Push `nums[j]`.

The first $n$ iterations only warm the stack with the wrapped copy; the last $n$ write the final answers. The answer array starts filled with `-1`.

```text
ans = [-1] * n
stk = []
for i = 2 * n - 1 down to 0:
    j = i % n
    while stk and stk[-1] <= nums[j]:
        stk.pop()
    if stk:
        ans[j] = stk[-1]
    stk.append(nums[j])
return ans
```

For an index $j$, the circular successors in order are `nums[j+1..n-1]` followed by `nums[0..j-1]`, which is exactly the suffix of the doubled array after position $j$ up to position $j + n - 1$. When the scan reaches `i = j` in the second half, all of those positions have been processed, so the stack algorithm is identical to the linear next-greater-element algorithm applied to that suffix. Its invariant - the stack holds a decreasing sequence of surviving candidates - gives that the top after popping values `<= nums[j]` is the first strictly greater successor, and an empty stack means none exists in the whole circle, leaving `-1`. Popping equals is what enforces "strictly greater".

## Complexity

- **Time:** $O(n)$ - $2n$ iterations, each position pushed once and popped at most once.
- **Space:** $O(n)$ for the stack and the answer.

## Edge cases

- One element: the doubled scan sees it twice, finds no greater value, and returns `[-1]`.
- All values equal: everything is popped by its equal neighbour and every answer stays `-1`.
- Strictly increasing: each element's next greater is its right neighbour, and the maximum stays `-1`.
- Strictly decreasing: each element wraps around to a larger predecessor, except the maximum.
- Duplicates (`[1, 2, 1]`): the last `1` wraps to `2`, and `<=` prevents the equal `1` from being reported.
