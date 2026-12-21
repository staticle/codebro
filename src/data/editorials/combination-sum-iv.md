Count how many sequences of elements from the distinct array `nums` sum to `target`, where different orders count separately. That last word is the whole problem: with `nums = [1,2,3]` and `target = 4` there are 7 ordered ways but only 4 unordered combinations. The naive traps are exponential recursion over sequences, and the classic coin-change loop (`for each coin, for each sum`), which counts unordered combinations and silently returns the wrong answer.

## The key observation

Order matters, so do not classify sequences by which values they contain - classify them by their last element. Every sequence summing to `s` ends in some `x` from `nums`, and deleting that last element leaves a sequence summing to `s - x`. This is a bijection between sequences summing to `s` and pairs (sequence summing to `s-x`, last element `x`), so

$$f[s] = \sum_{x \in nums,\ x \le s} f[s - x]$$

with `f[0] = 1` for the empty sequence.

## Approach

- Allocate `f[0..target]` and set `f[0] = 1`.
- For `s` from 1 to `target`, add `f[s - x]` for every `x` in `nums` with `x <= s`.
- Return `f[target]`.

```text
f = [0] * (target + 1)
f[0] = 1
for s in 1..target:
    for x in nums:
        if s >= x:
            f[s] += f[s - x]
return f[target]
```

The difference from coin change is the loop order: the sum is the outer loop and the choice is the inner one, so `[1,2]` and `[2,1]` are reached through different last elements and both count. The recurrence is correct by strong induction: every ordered sequence summing to `s` has exactly one last element, and removing it gives a distinct ordered sequence summing to `s - x`; conversely, appending `x` to any such sequence gives one summing to `s`. Since `nums` is distinct, different `x` never double-count the same sequence, and `s - x < s` means all needed values are already computed.

## Complexity

- **Time:** `O(target * len(nums))` - each state tries each value once.
- **Space:** `O(target)` for the one-dimensional table.

## Edge cases

- `target` smaller than every `nums[i]`: returns 0 (example 2: `nums = [9]`, `target = 3`).
- `nums` contains 1: every sum up to `target` is reachable.
- `target = 0`: the empty sequence counts once; the table returns `f[0] = 1`.
- Large counts: the statement guarantees a 32-bit answer, but accumulating in a wider type is safer in languages without that guarantee.
- Duplicate values would break the last-element argument; the constraints promise distinctness.
