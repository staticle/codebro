A pointer starts on a zero cell, picks a direction, passes over zeros unchanged, and whenever it lands on a positive cell it decrements it, reverses, and steps. Count the (start, direction) selections that end with every cell zero. With `n <= 100` one could simulate each of the at most 202 selections, but the bouncing has a clean structure that reduces the count to a prefix-sum balance test.

## The key observation

Fix the start `z` and let `L` and `R` be the sums of the elements strictly left and strictly right of it. Every decrement reverses the direction, so the pointer alternates between consuming one unit from the nearest positive cell on the left and one unit on the right. Each side's units are consumed from the inside out, but a side is exhausted exactly when its total is consumed, so only the totals matter. Starting left, the consumption order is `L, R, L, R, ...`; the process is valid exactly when both sides can be drained, i.e. `L == R` (either direction works) or `|L - R| == 1` (only the direction toward the larger side works). A larger imbalance leaves stones on one side when the pointer exits.

## Approach

Sweep once keeping `left`, the sum of positives seen so far, and `s = sum(nums)`. At each zero cell, `right = s - left`; add 2 if `left == right`, add 1 if `abs(left - right) == 1`, otherwise nothing.

```text
s = sum(nums)
ans = 0
left = 0
for x in nums:
    if x > 0:
        left += x
    else:
        if 2 * left == s:
            ans += 2
        else if abs(2 * left - s) == 1:
            ans += 1
return ans
```

The alternating consumption is forced: after a decrement the pointer moves away from that cell, and by the time it returns the cell may be zero, so the next unit on that side is the next positive cell. The number of units available on each side is fixed, so the process succeeds iff the alternation ends when both sides are empty - exactly the balance condition above. Since `right = s - left`, the tests `2*left == s` and `abs(2*left - s) == 1` implement `L == R` and `|L - R| == 1` exactly, and each zero cell is evaluated independently.

## Complexity

- **Time:** `O(n)` - a single pass.
- **Space:** `O(1)`.

## Edge cases

- All zeros: `s = 0`, every zero contributes 2, so `2 * n` selections.
- A zero at the boundary: all positives on one side, a large imbalance, contributes 0 unless the total is at most one stone.
- `[1, 0]`: `L = 1`, `R = 0`, so only the direction toward the larger side works - one valid selection.
- Multiple zero cells with different balances each contribute independently.
- Values up to 100 and `n` up to 100: the total fits easily in an int.
