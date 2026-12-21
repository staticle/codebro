The array holds `n` integers, each in `[1, n]`, so every value is a valid slot in `1..n` - but values repeat and some never appear. We must return every value in `1..n` that is absent. The naive trap is to test each candidate by scanning the whole array, which is `O(n^2)` at `n = 10^5`, or to sort first, which costs `O(n log n)` and mutates the input. What matters here is the bounded value range: it lets one pass record presence and a second pass report the gaps.

## Approach

The references keep a presence table indexed by value: the Python solution builds a `set` of `nums`, while the Java solution allocates a `boolean` array of length `n + 1`. Either way the algorithm is the same:

- Mark every value that occurs.
- Walk the candidates `1` through `n` in order and collect the unmarked ones.

Ascending output falls out of the final walk for free; no explicit sort is needed.

```text
present = table over 1..n, initially all false
for x in nums:
    present[x] = true
result = []
for v in 1..n:
    if not present[v]:
        result.append(v)
return result
```

After the first loop, `present[v]` is true exactly when `v` occurs in `nums`: every element writes its own slot once, and repeats write the same slot again. Because the constraints guarantee `nums[i]` lies in `[1, n]`, no write escapes the table and no occurrence is lost. The second loop visits every candidate exactly once, so it returns precisely the complement of the present set, in ascending order.

The follow-up asks for `O(1)` extra space. The same table can be encoded in `nums` itself: for each value `x`, negate `nums[|x| - 1]` if that entry is still positive. Indices that remain positive afterwards correspond to missing values. Taking the absolute value before indexing is essential, since earlier iterations may already have negated the entry. This variant is not what the reference does, but it is the reason the bounded range is the useful constraint.

## Complexity

- **Time:** `O(n)` - one pass to mark, one pass to scan.
- **Space:** `O(n)` for the set or boolean table (`O(1)` extra for the in-place variant).

## Edge cases

- Every value appears: the result is empty.
- Duplicates such as `[1, 1]` return `[2]`; a repeated value merely marks the same slot again.
- `n = 1` with `nums = [1]` returns `[]`.
- The output is ascending because candidates are scanned in order.
- In the in-place variant, a slot may already be negative when another value points at it, so always read through `abs`.
