The input array is sorted in non-decreasing order but may contain negative numbers, and the task is to return all squares in non-decreasing order. Squaring destroys the given order: the most negative value can produce the largest square. The trivial trap is squaring and re-sorting - `O(n log n)` and exactly what the follow-up asks to avoid; a second trap is merging the negative and non-negative halves with the wrong orientation.

## The key observation

Absolute value in a sorted array is V-shaped: it decreases toward zero, then increases. So the largest remaining square always sits at one of the two ends of the current window `[i, j]`.

## Approach

1. Set `i = 0`, `j = n - 1`, `ans = []`.
2. While `i <= j`: compare `nums[i]^2` with `nums[j]^2`; append the larger and move that pointer inward.
3. Reverse `ans`, which was built from largest to smallest.

```text
i = 0; j = n - 1; ans = []
while i <= j:
    a = nums[i] * nums[i]
    b = nums[j] * nums[j]
    if a > b:
        ans.append(a); i += 1
    else:
        ans.append(b); j -= 1
return reverse(ans)
```

By the V-shape, the maximum square among `nums[i..j]` is at an end, so each appended value is the next largest square overall. `ans` therefore holds the complete multiset in non-increasing order, and reversing yields non-decreasing order - the required output. Every index is consumed exactly once, since each iteration removes one end of the window, so nothing is duplicated or dropped. Ties (`a == b`) pick the right end, which is harmless because the two squares are equal.

## Complexity

- **Time:** `O(n)` - each iteration shrinks the window by one, and the final reverse is linear.
- **Space:** `O(n)` for the output; `O(1)` extra if the output is filled from the back instead of reversed.

## Edge cases

- All negative: the squares come out in reverse of the input order.
- All non-negative: the input is already the answer.
- Zeros: square to zero and sit in the middle of the comparison.
- A single element: returns its square.
- Duplicate values: each occurrence is emitted.
- Mixed signs: the V-shape handles the crossing without splitting the array.
