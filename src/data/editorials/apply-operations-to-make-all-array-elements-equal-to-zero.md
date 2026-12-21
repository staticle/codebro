`nums` is a non-negative array and `k` is a positive window size. One operation picks any length-`k` subarray and decrements every element in it by 1, any number of times. Decide whether all elements can become exactly zero. With `n` up to $10^5$ and values up to $10^6$, simulating operations one at a time is far too slow (up to $10^{11}$ decrements), and the total sum being divisible by `k` is necessary but not sufficient - badly placed windows can drive elements negative.

## The key observation

Process left to right. Once every position before `i` is zero, no operation may start before `i` any more: operations only decrement, and a window starting earlier would cover an already-zero position and make it negative, which no later operation can repair. So among the not-yet-decided windows, only the one starting exactly at `i` covers `i`, and its multiplicity is forced: it must be exactly the value remaining at `i`. The problem becomes a deterministic simulation, and the only question is whether the forced choices ever fail.

## Approach

- Keep a difference array `d` of length `n + 1` and a running balance `s`. In the reference, `s` is the negation of the number of active operations at `i`, so `nums[i] + s` is the value remaining after all windows covering `i`.
- For each `i`: apply `s += d[i]`, then `x = nums[i] + s`.
- If `x == 0`, nothing starts here - continue.
- If `x < 0`, earlier forced windows over-decremented this position - return `false`. If `i + k > n`, the required window does not fit - return `false`.
- Otherwise start `x` windows at `i`: they become active (`s -= x`) and expire after `i + k - 1` (`d[i + k] += x`).
- If the loop finishes, return `true`.

```text
d = array of n + 1 zeros
s = 0
for i from 0 to n - 1:
    s += d[i]
    x = nums[i] + s
    if x == 0: continue
    if x < 0 or i + k > n: return false
    s -= x
    d[i + k] += x
return true
```

The invariant is that after processing `i`, positions `0..i` are exactly zero under the forced operations and `-s` equals the number of operations covering `i + 1`. The forcing argument shows any feasible solution must start exactly `x` windows at each `i` where the remainder is positive, so a failure (`x < 0` or a window past the end) proves no solution exists - the algorithm never had a choice. If the loop completes, every remainder was zero at its position, so the constructed operation counts zero the whole array.

## Complexity

- **Time:** $O(n)$ - one pass, constant work per index.
- **Space:** $O(n)$ for the difference array.

## Edge cases

- `k = 1`: every element is independently reducible, so the answer is always `true` for non-negative input.
- `k = n`: the whole array is the only window, so it works exactly when all values are equal.
- Already all zeros: returns `true` immediately.
- `x < 0`: detects a window that over-decremented an earlier position.
- `i + k > n`: detects a forced window that would run past the end.
- Sum not divisible by `k`: the forced choices eventually fail, and the code catches it.
