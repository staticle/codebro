`nums` should hold each number from `0` to `n-1` once, but it has two extra entries: exactly two values appear twice and all others once. Find the two repeated values in any order - for `[0,3,2,1,3,2]` that is `[2,3]`. With `n <= 100` the traps are stylistic rather than algorithmic: comparing every pair is `O(n^2)`, sorting first is `O(n log n)`, and assuming the duplicates sit at the end is simply wrong. Counting occurrences answers it directly.

## Approach

- Count how often each value occurs with a hash map (the Python reference uses `Counter`).
- Return every value whose count is 2.

```text
cnt = empty map
for x in nums:
    cnt[x] += 1
ans = []
for x, c in cnt:
    if c == 2:
        ans.append(x)
return ans
```

The constraints guarantee exactly two values occur twice and every other value occurs once, so the filter `c == 2` selects precisely the sneaky numbers and nothing else - the answer always has size two. Since the values lie in `[0, n)`, a plain array of size n indexed by value is an equivalent counter with no hashing; XOR or sum tricks can recover the pair in theory but need extra case analysis, so counting is the simplest complete method.

## Complexity

- **Time:** `O(n)` expected - one pass to count, one over the at most n distinct keys; hashing can degrade to `O(n^2)` in adversarial cases.
- **Space:** `O(n)` for the map (or the counting array).

## Edge cases

- A duplicated 0 is handled like any other value: `[0,0,2,1,2]` gives `[0,2]`.
- `n = 2`, `nums = [0,1,0,1]`: `[0,1]`.
- The two duplicates need not be adjacent.
- Order is unspecified; the reference returns map order, which is allowed.
- Values are bounded by `n-1`, so an array counter of size n also works.
