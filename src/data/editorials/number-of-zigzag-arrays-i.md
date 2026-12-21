Count arrays of length `n` with values in `[l, r]`, no two adjacent values equal, and no three consecutive values strictly increasing or strictly decreasing. Here `n <= 2000` and the value range has `m = r - l + 1 <= 2000` values, and the answer is taken modulo `10^9 + 7`. Brute force over arrays is exponential, and even a plain DP that sums over all previous values per state is `O(n * m^2)` - about `8 * 10^9` operations at the constraint limits, which is the trap. The reference solution collapses each transition into prefix and suffix sums.

## Approach

- State: `up[v]` counts valid prefixes of the current length that end at value `v` with the last comparison going up, and `down[v]` likewise with the last comparison going down. Every length-1 array contributes `1` to both states of every value.
- To end at `v` going up, the previous value `u` must satisfy `u < v` and have ended going down: `new_up[v] = sum of down[u]` for `u < v`.
- To end at `v` going down, the previous value `u` must satisfy `u > v` and have ended going up: `new_down[v] = sum of up[u]` for `u > v`.
- Evaluate all these range sums with a prefix-sum array over `down` and a suffix-sum array over `up`, then iterate `n - 1` times. The answer is `sum(up) + sum(down)` modulo `10^9 + 7`.

```text
m = r - l + 1
up = [1] * m; down = [1] * m
repeat n - 1 times:
    pre[0] = 0; pre[i + 1] = pre[i] + down[i]    # prefix sums of down
    suf[m] = 0; suf[i] = suf[i + 1] + up[i]      # suffix sums of up
    up[i] = pre[i]          # equals sum of down[u] for u < i
    down[i] = suf[i + 1]    # equals sum of up[u] for u > i
return (sum(up) + sum(down)) mod 1e9 + 7
```

The invariant is that `up[v]` and `down[v]` always count exactly the valid zigzag prefixes of the current length ending at `v` with that last direction. The no-three-in-a-row rule forces directions to alternate, and "adjacent unequal" is exactly the `u < v` or `u > v` restriction on the range, so the two sum families are the complete transition. Prefix and suffix sums evaluate each range in `O(1)` per state without changing any value, keeping the recurrence exact while cutting a factor of `m`.

## Complexity

- **Time:** `O(n * m)` - two linear sweeps per step.
- **Space:** `O(m)` for the four arrays.

## Edge cases

- `n = 3, l = 4, r = 5`: only `[4, 5, 4]` and `[5, 4, 5]`, answer `2`.
- `m = 2`: only strict alternation is possible, and the count stays `2` for every `n >= 3`.
- The answer explodes quickly, so reduce modulo `10^9 + 7` after every accumulation.
- `n = 3` is the minimum; with `n - 1 = 2` iterations the DP still starts from all-ones length-1 prefixes.