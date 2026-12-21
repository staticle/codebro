We need the number of **distinct** value pairs `(a, b)` with `|a - b| = k`, not the number of index pairs. That distinction is the whole problem: `[3, 1, 3, 5]` with `k = 2` contains two index pairs for `(3, 5)` and two for `(1, 3)`, but only two distinct pairs. The naive double loop over indices counts duplicates repeatedly and runs in `O(n^2)`; a set of index pairs would fix the overcount but still costs quadratic time. `k = 0` is the special case worth calling out: it needs two occurrences of the same value, yet still contributes a single pair.

## Approach

Scan once, keeping two hash sets:

- `vis`: every value seen so far.
- `ans`: the smaller value of every k-diff pair discovered so far.

For the current value `x`, any earlier value that forms a pair with it must be `x - k` or `x + k`. If `x - k` was seen, `x` is the larger element, so add `x - k` to `ans`. If `x + k` was seen, `x` is the smaller element, so add `x` itself. Then insert `x` into `vis`.

```text
ans = empty set
vis = empty set
for x in nums:
    if x - k in vis:
        ans.add(x - k)
    if x + k in vis:
        ans.add(x)
    vis.add(x)
return size(ans)
```

Keying `ans` by the smaller element means each value pair has exactly one representative no matter which of its two elements is processed second - the pair `(a, a + k)` is recorded as `a` from either side. For `k = 0`, `x - k` and `x + k` are both `x`, so a pair is only found when `x` is already in `vis`, i.e. at its second occurrence; the set keeps it at one.

Invariant after processing a prefix: `vis` holds exactly the values in that prefix, and `ans` holds exactly the smaller elements of the k-diff pairs fully contained in it. When `x` arrives, the only new pairs are those joining `x` to an earlier value, and those earlier values are exactly `x - k` and `x + k`; each is inserted under its smaller element, and set insertion collapses repeats. At the end `ans` therefore has one entry per distinct k-diff pair.

## Complexity

- **Time:** `O(n)` expected - one pass with constant expected-time hash operations.
- **Space:** `O(n)` for the two sets.

## Edge cases

- `k = 0` with all distinct values: no value repeats, answer `0`.
- `k = 0` with `[1, 1, 1]`: one pair `(1, 1)`, answer `1`.
- Duplicates with `k > 0`, as in `[1, 1, 3]`, `k = 2`: still one pair `(1, 3)`.
- `[1, 2, 1, 2]`, `k = 1`: the pair `(1, 2)` is counted once, answer `1`.
- Negative values, e.g. `[-1, 1]`, `k = 2`: answer `1`.
- `k` larger than the whole value range: answer `0`.
