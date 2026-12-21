Each task has a fixed duration; a session holds any subset whose total is at most `sessionTime`, and a task may never be split across sessions. With `n <= 14` and tiny durations, the trap is to reason greedily - packing the longest tasks first, or always starting a new session when the current one overflows. Bin packing by size is not optimal in general, and the search space of orderings is `n!`, far too large. What is small is the set of task subsets: `2^14 = 16384` masks.

## Approach

Work over task subsets with a bitmask DP.

- Precompute `total[mask]`, the summed duration of the tasks in `mask`, by `total[mask] = total[mask without lowest bit] + tasks[lowest bit]`.
- Mark `ok[mask]` when `total[mask] <= sessionTime` - that subset fits in one session.
- Let `f[mask]` be the minimum number of sessions needed to finish exactly the tasks in `mask`, with `f[0] = 0`.
- For each non-empty `mask`, enumerate its non-empty submasks `s` and, when `ok[s]`, update `f[mask] = min(f[mask], f[mask ^ s] + 1)`. Submasks are enumerated with `s = (s - 1) & mask`.
- Return `f[(1 << n) - 1]`.

```text
total[0] = 0
for mask in 1 .. (1 << n) - 1:
    bit = mask & -mask
    total[mask] = total[mask ^ bit] + tasks[index of bit]

f[0] = 0, f[mask > 0] = infinity
for mask in 1 .. (1 << n) - 1:
    s = mask
    while s:
        if total[s] <= sessionTime:
            f[mask] = min(f[mask], f[mask ^ s] + 1)
        s = (s - 1) & mask
return f[(1 << n) - 1]
```

The invariant is that `f[mask]` is the true optimum for every already-processed mask. Take any optimal packing of `mask` and look at its last session: its task set `s` is a subset of `mask` with `ok[s]`, and the remaining sessions pack `mask ^ s` in at least `f[mask ^ s]` sessions by induction, so the optimum is at least the transition's value. Conversely every transition appends one valid session to a valid packing of `mask ^ s`, so `f` never claims less than a realizable packing. The two bounds meet at the optimum. Because the last session of an optimal packing is an arbitrary `ok` submask, the enumeration misses nothing.

## Complexity

- **Time:** `O(3^n)` - the sum over all masks of their submask counts is `3^n`, about 4.8 million pairs at `n = 14`.
- **Space:** `O(2^n)` for `total`, `ok` and `f`.

## Edge cases

- One task: the answer is always 1.
- All tasks fit in one session: returns 1.
- Every task too large to pair with another: returns `n`.
- Equal durations: the DP treats equal-sized tasks at different positions as distinct bits, which is harmless.
- `sessionTime` equal to the maximum task: only tasks that exactly pack together share a session.
