Given an integer array `arr`, decide whether three odd numbers appear consecutively. The array has at most 1000 elements, so even an expensive scan passes, but the detail that matters is what "consecutive" means: any window of three adjacent indices, not just fixed triples such as `arr[0..2]`. A naive trap is checking only the first three elements, or checking triples with a nested loop and `% 2 == 1` while forgetting that an even number breaks a run in the middle. The reference solution needs neither windows nor modulo: a single running counter answers the question.

## Approach

Keep `cnt`, the length of the current suffix made only of odd numbers. For each value `x`:

1. If `x` is odd (`x & 1` is 1), increment `cnt`. If `cnt` is now 3, three consecutive odds exist, so return `true` immediately.
2. Otherwise `x` is even, and no run can cross it: reset `cnt` to 0.

If the loop finishes without `cnt` ever reaching 3, return `false`.

```text
cnt = 0
for x in arr:
    if x is odd:
        cnt += 1
        if cnt == 3:
            return true
    else:
        cnt = 0
return false
```

The bit test `x & 1` is just a fast parity check; it is equivalent to `x % 2 == 1` for the non-negative values in the input.

After every processed prefix, `cnt` is the length of its longest suffix consisting only of odd values. This holds initially (the empty suffix has length 0). An odd `x` extends every odd-only suffix by one, so the longest suffix grows by exactly one; an even `x` makes every suffix ending at it contain an even value, so the longest odd-only suffix becomes empty. If `cnt` reaches 3, that suffix is literally three consecutive odd numbers. If the scan ends with `cnt < 3`, no suffix at any point had length 3, so no window of three consecutive odds exists anywhere. The early return is therefore exact, not just an optimization.

## Complexity

- **Time:** $O(n)$ - each element is inspected once, with constant work per element.
- **Space:** $O(1)$ - only the counter is stored.

## Edge cases

- Fewer than three elements: the counter can never reach 3, so the result is `false`.
- All elements even: `cnt` keeps resetting to 0.
- Three odds at the very end: the counter reaches 3 on the last element and returns `true` inside the loop.
- An even value between two odd runs splits them; the reset is what prevents a false positive across the gap.
- Values are positive, but the parity test also behaves correctly for 0, which is even.
