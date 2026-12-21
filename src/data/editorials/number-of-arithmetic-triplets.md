Given a strictly increasing array and a positive `diff`, count index triples $i < j < k$ with $nums[j] - nums[i] = diff$ and $nums[k] - nums[j] = diff$. With $n \le 200$ and values at most 200, the constraints are tiny on purpose. The trap is over-engineering: a value-set solution is possible, but the reference simply enumerates triples, and $n^3/6 \approx 1.3$ million checks at the limit is trivial.

## Approach

The Python reference uses `combinations(nums, 3)`, which yields every increasing index triple exactly once, and sums a boolean for each: both adjacent differences must equal `diff`. The Rust reference writes the same enumeration as three nested loops and increments a counter.

```text
ans = 0
for i in 0 .. n-1:
    for j in i+1 .. n-1:
        for k in j+1 .. n-1:
            if nums[j] - nums[i] == diff and nums[k] - nums[j] == diff:
                ans += 1
return ans
```

The loops generate each triple $i < j < k$ exactly once, so the counter is incremented once per arithmetic triplet and never twice for the same one. Because `nums` is strictly increasing, index order and value order agree, and checking the two adjacent differences is exactly the definition. Hence the final count is the number of unique arithmetic triplets.

## Complexity

- **Time:** $O(n^3)$ - every triple is tested with constant work; at $n = 200$ that is about 1.3 million checks.
- **Space:** $O(1)$ beyond the output.

## Edge cases

- No matching triple: returns `0`, e.g. when `diff` exceeds the value range.
- `n = 3`: the single triple is checked once.
- Strictly increasing input means there are no duplicate values, so a triple is determined by its values.
- Values may start at `0`, so the code must not assume elements are positive.
- `diff` can be larger than every gap in the array, in which case the count is zero.
