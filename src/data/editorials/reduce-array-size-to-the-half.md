We may choose a set of values and delete every occurrence of each chosen value. The goal is to delete at least half the array with the smallest possible set. The naive traps are thinking in terms of positions (the operation removes all copies of a value, not an arbitrary subset), and picking values in arbitrary order - a set of `t` values always removes more if it contains the most frequent ones. Since the array length is even, "at least half" means at least `n/2` elements.

## Approach

Count the occurrences of every value. With `t` values chosen, the largest number of elements that can be removed is the sum of the `t` largest frequencies. So the answer is the smallest `t` for which twice that sum is at least `n`. The reference computes it directly: sort the frequency list in descending order, accumulate frequencies one value at a time, and stop as soon as `2 * removed >= n`; the number of values accumulated is the answer.

```text
freq = frequency map of arr
sort freq values descending
removed = 0, chosen = 0
for f in freq:
    removed += f
    chosen += 1
    if 2*removed >= n: break
return chosen
```

Why is the greedy prefix optimal? For any `t`, the best possible removal with `t` values is the sum of the `t` largest frequencies: if a chosen value is less frequent than an unchosen one, swapping them never decreases the total. The loop evaluates exactly those prefix sums, so the first `t` that reaches `n/2` is the minimum - every smaller `t` removes strictly less than half. Choosing whole values also means the last value may overshoot the half point, which is allowed because the requirement is "at least".

## Complexity

- **Time:** `O(n log n)` - counting is `O(n)` and sorting the at most `n` frequencies dominates.
- **Space:** `O(n)` for the frequency map. The C++ reference instead indexes a count array by value, using `O(max(arr))` space.

## Edge cases

- All elements equal: one value removes everything, answer 1.
- All distinct (even `n`): answer `n/2`.
- A frequency exactly completes half: the loop stops immediately after adding it.
- Frequencies straddling the half point: the final value is only partially needed but counts fully.
- `n = 2`: one value always suffices.
