Count ordered pairs of distinct indices `(i, j)` such that `nums[i] + nums[j]` equals `target`, where `nums` holds digit strings. With at most 100 strings, the intended solution is the direct double scan - `O(n^2)` is negligible - and the traps are conceptual: counting unordered pairs, forgetting `i != j`, or deduplicating equal strings that occupy different indices. Every index is an entity, even when two entries have the same text.

## The key observation

The pair is ordered and index-based. For each `i` there are only `n - 1` legal partners, and the same two texts can contribute twice (`"77" + "77"` from indices `(2, 3)` and `(3, 2)`). A set of seen strings would lose exactly those pairs, so the scan must work over positions.

## Approach

- Initialize `ans = 0`.
- For every `i` from `0` to `n-1`:
- For every `j` from `0` to `n-1`:
- If `i != j` and `nums[i] + nums[j] == target`, increment `ans`.
- Return `ans`.

```text
ans = 0
for i = 0 to n-1:
    for j = 0 to n-1:
        if i != j and nums[i] + nums[j] == target:
            ans += 1
return ans
```

The two loops enumerate every ordered pair of positions exactly once, and the guard removes only the pairs with equal indices, which the definition excludes. The counter increments exactly for the pairs whose concatenation matches, so the final value is precisely the number of valid pairs. Equal strings at different indices are counted separately because the loop variables are indices, not values - this is what makes `[1,1,1]` with target `11` yield 6 instead of 3.

## Complexity

- **Time:** `O(n^2 * L)`, where `L <= len(target)` bounds the concatenation and comparison; with `n <= 100` this is tiny.
- **Space:** `O(L)` for the temporary concatenation, `O(1)` otherwise.

## Edge cases

- All entries equal and target is their double: every ordered pair with distinct indices counts, `n * (n - 1)` pairs.
- A string longer than `target`: its concatenations can never match, and they are rejected by the comparison.
- Duplicate strings: counted per index, never deduplicated.
- `i != j` matters when a single entry equals `target` and pairs with itself only - that pair is invalid.
- Leading zeros do not occur by the constraints, so plain string concatenation and comparison are safe.
