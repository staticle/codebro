Schedule a multiset of labeled tasks on one CPU, one task per interval, with at least `n` other intervals between two runs of the same label; idle intervals are allowed. Return the minimum number of intervals needed. There are at most `10^4` tasks, 26 labels and `n <= 100`. A max-heap plus a cooldown queue simulates this correctly but is far more machinery than the problem needs. The other naive trap is applying the skeleton formula without comparing it to the task count, which overestimates whenever many distinct tasks are available to fill the gaps.

## The key observation

Look at the most frequent label, say `A`, occurring `x` times. Between consecutive `A`s there must be `n` intervals, so the schedule contains at least `(x - 1) * (n + 1) + 1` intervals. If several labels share the maximum count `x`, the final block must hold all of them, giving `(x - 1) * (n + 1) + s`, where `s` is the number of labels with count `x`. Separately, the schedule cannot be shorter than the number of tasks. Both bounds are attainable, so the answer is their maximum.

## Approach

- Count occurrences of each label.
- Let `x` be the maximum count and `s` the number of labels achieving it.
- Return `max(tasks.length, (x - 1) * (n + 1) + s)`.

```text
freq = count of each label
x = max(freq)
s = number of labels with freq == x
return max(len(tasks), (x - 1) * (n + 1) + s)
```

The skeleton is `x - 1` full blocks of `n + 1` slots plus a last block of `s` slots holding one copy of each maximum label. All remaining tasks are placed into the open slots of the skeleton, most frequent first. When they fill every slot there is no idle and the schedule has length `len(tasks)`; otherwise the idle slots are exactly the unfilled cells of the skeleton, whose length is `(x - 1) * (n + 1) + s`. The `max` selects whichever situation applies.

The lower bound is the correctness core: each of the `x - 1` gaps after a copy of the maximum label needs `n` other intervals, and the last copies of the `s` tied labels need distinct slots, so no schedule can beat `(x - 1) * (n + 1) + s`; no schedule can beat the number of tasks either. The round-robin placement described above meets the cooldown because within a block every label appears at most once, and a label placed in consecutive blocks is separated by a full block of `n + 1` positions - at least `n + 1 > n`. Hence the maximum of the two bounds is exactly the optimum.

## Complexity

- **Time:** `O(t)` to count the tasks, where `t = tasks.length`; the formula is constant work.
- **Space:** `O(1)` - at most 26 counters.

## Edge cases

- `n = 0`: no cooldown, `(x - 1) + s <= len(tasks)`, returns `len(tasks)`.
- A single label: returns `(t - 1) * (n + 1) + 1`, the skeleton with idles.
- All labels distinct: every count is 1, `x = s = 1`, returns `len(tasks)`.
- Ties for the maximum: `s` counts all of them, so the last block is sized correctly.
- Many low-frequency tasks, e.g. `["A","A","A","B","C","D","E","F","G"]` with `n = 2`: the task count dominates and no idle is needed.
- Very large `n` with few tasks: the skeleton dominates.
