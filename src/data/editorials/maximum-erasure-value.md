We must erase one contiguous subarray whose elements are all distinct, maximizing the sum of what is erased. All values are positive, and the array can have $10^5$ elements. The naive trap is testing every subarray for uniqueness, $O(n^2)$ or worse; a sliding window that merely drops one element at a time when a duplicate appears is already $O(n)$, but the reference uses a sharper form: the window's left edge jumps directly past the previous occurrence.

## The key observation

Fix a right end $i-1$ (0-based). Among all distinct-element windows ending there, the longest one has the largest sum, because all values are positive. That longest window starts just after the last occurrence of `nums[i-1]` that lies inside the current window. Maintaining `last[v]` as the most recent position of value $v$ and a left boundary `j`, the new boundary is simply `j = max(j, last[v])`. The `max` matters: the boundary never moves left, since a position once excluded by a duplicate can never belong to a later valid window.

## Approach

Use 1-based positions: `last[v] = 0` initially and `j = 0` is the number of excluded elements, so the window is `nums[j..i-1]` when processing position `i`. Prefix sums `s` give its sum as `s[i] - s[j]`. For each position, raise `j` to the previous occurrence of the value, update the best answer, and record the new occurrence.

```text
last = [0] * (max(nums) + 1)
s = prefix sums of nums, s[0] = 0
ans = j = 0
for i, v in enumerate(nums, start=1):
    j = max(j, last[v])
    ans = max(ans, s[i] - s[j])
    last[v] = i
return ans
```

## Correctness

Invariant: before processing position $i$, the window `nums[j..i-1]` contains no duplicate. Initially it is empty. When value $v$ arrives, any duplicate of it in the window sits at `last[v]` or earlier; moving `j` to `max(j, last[v])` excludes every element up to and including that occurrence, so $v$ is unique again, and no other value becomes duplicated because the window only shrinks. The window is also the longest distinct window ending at $i-1$: any longer one would include the earlier $v$, a duplicate. Since values are positive, its sum `s[i] - s[j]` is the best score for that right end, and the maximum over all right ends is the answer.

## Complexity

- **Time:** $O(n)$ - each position is processed once and `j` only moves forward.
- **Space:** $O(n + V)$ - the prefix array of length $n+1$ and the last-occurrence array over values up to $V = \max(\texttt{nums})$.

## Edge cases

- All elements distinct: `j` stays 0 and the answer is the total sum.
- One repeated value throughout: the window is always a single element, and the answer is the maximum element.
- `n = 1`: the single element is erased.
- Adjacent duplicates: the boundary jumps by one, leaving only the newer copy.
- A duplicate far to the left, outside the window: `max(j, last[v])` keeps the current `j`, so stale occurrences do not shrink the window.
