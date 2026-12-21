In one second every occurrence of `01` is simultaneously replaced by `10`. Return the number of seconds until no `01` remains. The length is at most 1000, so an honest simulation is fast enough. The trap is the simultaneity: a single left-to-right pass that swaps pairs does not model one second, because a `1` that just moved can create a new `01` that should only move in the next second. For example `"0011"` becomes `"0101"` after one second, not `"0110"`.

## The key observation

Replacing every `01` by `10` on the whole string performs exactly one second of the process: all pairs present at the start are replaced, and the replacement text is not rescanned for new pairs. So the simulation is short - loop while any `01` exists.

## Approach

- Start with `ans = 0`.
- While the string contains `"01"`, replace all non-overlapping occurrences of `"01"` with `"10"` in one sweep and increment `ans`.
- Return `ans` when no `01` remains.

```text
ans = 0
while s contains "01":
    s = replace all "01" with "10" in s
    ans += 1
return ans
```

By induction, after `t` iterations the string equals the state after `t` seconds: the replacement is simultaneous, exactly as defined, and non-overlapping occurrences of `01` cannot share a character anyway. The loop stops exactly when the process is stable, so `ans` is the required time. It terminates because every replacement moves a `1` one position left across a `0`, decreasing the number of `(0 before 1)` inversions by one per swap, and nothing creates new inversions. For the follow-up, an `O(n)` scan tracks the zeros seen so far and, for each `1` that has zeros before it, advances `time = max(time + 1, zeros)`.

## Complexity

- **Time:** `O(n^2)` worst case - up to `O(n)` seconds, each pass `O(n)`; with `n <= 1000` this is at most a few million steps.
- **Space:** `O(n)` for the rewritten string.

## Edge cases

- Already sorted (`"11100"`): 0 seconds.
- All zeros or all ones: 0.
- `"0011"`: 3 seconds (`0011 -> 0101 -> 1010 -> 1100`).
- `"0110101"`: 4 seconds.
- Alternating strings are the worst case for the number of seconds.
- `n = 1`: 0.
