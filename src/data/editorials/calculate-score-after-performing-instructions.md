Two arrays describe a tiny program: `instructions[i]` is `"add"` or `"jump"`, and `values[i]` is either the amount to add or the offset to jump by. Execution starts at index `0` with score `0`, and stops when the index leaves `[0, n)` or when it lands on an instruction that has already run - the revisited instruction is not executed. The offset may be negative, so jumps can go backwards, and there may be cycles. The trap is a loop that jumps forever because nothing tracks visited indices.

## Approach

- Keep a boolean `visited` array of size `n`, a `score`, and the current index `i`.
- While `i` is in bounds and `visited[i]` is false: mark `i` as visited, then either add `values[i]` to the score and advance by one (for `add`), or jump to `i + values[i]` (for `jump`).
- Return the score when the loop ends.

```text
n = len(instructions)
visited = [false] * n
score = 0
i = 0
while 0 <= i < n and not visited[i]:
    visited[i] = true
    if instructions[i] == "add":
        score += values[i]
        i += 1
    else:
        i += values[i]
return score
```

Each iteration executes exactly one not-yet-executed instruction and applies exactly the rule the problem states for it: `add` changes the score and advances by one, `jump` leaves the score alone and moves by the stored offset. The loop condition is precisely the termination rule - out of bounds, or the next instruction was already executed - so the simulation stops exactly when the real process would. Termination is guaranteed: every iteration marks a new index, so there can be at most `n` iterations, even if jumps form a cycle. The score is only ever changed by executed `add` instructions, so it equals the final score of the process.

## Complexity

- **Time:** `O(n)` - each index is executed at most once, and each execution is constant work.
- **Space:** `O(n)` for the visited array.

## Edge cases

- `"jump"` with value `0`: the index revisits itself immediately, answer is the current score (often `0`).
- First jump goes out of bounds: the answer is `0`.
- Negative jump offsets: indices move left, and the visited check still stops any cycle.
- All `"add"`: the answer is the sum of `values`, with `i` eventually reaching `n`.
- Negative values on an `"add"`: the score can decrease; it is just added as given.
- Any jump chain staying in bounds must eventually repeat an index - there are only `n` of them - so the visited check always terminates it.
