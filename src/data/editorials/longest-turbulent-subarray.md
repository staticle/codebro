Find the length of the longest contiguous subarray in which the comparison sign flips at every step - either up-down-up... or down-up-down... Equal neighbors break turbulence. With `n` up to `4 * 10^4`, testing every subarray is `O(n^2)` and is the naive trap; a second trap is tracking only one direction and missing runs that begin with the other sign.

## The key observation

Turbulence is local: a run ending with an up step can only be extended by a down step, and vice versa. Two Kadane-style states - the best run ending here with an up step and with a down step - are enough to describe all runs.

## Approach

1. Initialize `up = down = ans = 1`; a single element is trivially turbulent.
2. For each adjacent pair `(a, b)`: `new_up = down + 1` if `a < b`, else `1`; `new_down = up + 1` if `a > b`, else `1`.
3. Assign `up, down = new_up, new_down` and update `ans = max(ans, up, down)`.

```text
up = down = ans = 1
for each adjacent pair (a, b):
    new_up   = down + 1 if a < b else 1
    new_down = up + 1   if a > b else 1
    up, down = new_up, new_down
    ans = max(ans, up, down)
return ans
```

Invariant: after processing `b`, `up` is the length of the longest turbulent subarray ending at `b` whose last comparison is `a < b`, and `down` the same for `a > b`. A run ending with an up step must have ended with a down step just before it, so it extends `down`; if `a >= b`, no up-ending run can include `b` and the best is the singleton with length 1. The symmetric argument gives `down`. Taking the maximum over all endpoints yields the global longest run, since every turbulent subarray ends somewhere.

## Complexity

- **Time:** `O(n)` - one pass over adjacent pairs.
- **Space:** `O(1)` - four scalars.

## Edge cases

- Single element: `1`.
- All elements equal: `1`, since equal neighbors reset both states.
- Strictly monotone array: `2`.
- Perfect zigzag: `n`.
- Two unequal elements: `2`.
- A run that starts with a down step: handled by the `down` state, the reason both states are needed.
