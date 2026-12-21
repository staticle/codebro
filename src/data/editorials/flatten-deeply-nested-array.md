Given a multi-dimensional array `arr` and a depth `n`, return it flattened by at most `n` levels, without `Array.flat`. Elements of the outermost array are at depth `0`, and a subarray is expanded only when its depth is less than `n`; `n = 0` therefore returns the input unchanged. The traps are off-by-one depth handling and mutating the input - the reference builds new arrays and leaves `arr` alone.

## Approach

The reference is a recursion carrying the remaining depth:

- If `n` is falsy (`0`), return `arr` as-is.
- Otherwise create `ans = []` and iterate the elements.
- A nested array with remaining depth is replaced by spreading `flat(x, n - 1)` into `ans`.
- Anything else - a number, or a subarray once the depth is exhausted - is pushed as one element.
- Return `ans`.

```text
flat(arr, n):
    if n == 0:
        return arr
    ans = []
    for x in arr:
        if isArray(x) and n > 0:
            ans.push(...flat(x, n - 1))
        else:
            ans.push(x)
    return ans
```

At depth `d` the remaining budget is `n - d`, and a subarray found there is expanded exactly when `n - d > 0`, i.e. `d < n` - the definition in the statement. The recursive call handles that subarray's own elements at depth `d + 1`. The spread copies the returned elements into `ans`, so no array is ever mutated.

Invariant: `flat(arr, n)` returns `arr` with every subarray at depth `< n` replaced by its contents and every element at depth `>= n` kept intact. Induction on `n`: for `n = 0` it is the identity; for `n > 0`, each top-level element is either a scalar (kept) or a subarray, which by the induction hypothesis becomes `flat(sub, n - 1)` - flattened with one less level - and is spliced in. That is exactly the first `n` levels.

## Complexity

- **Time:** `O(N * min(n, D))` in the worst case, where `N` is the total number of elements and `D` the nesting depth, because an element is re-spread into a new array at every level above it; `n = 0` is `O(1)`.
- **Space:** `O(N)` for the output plus `O(min(n, D))` recursion stack.

## Edge cases

- `n = 0`: the very same array reference is returned, not a copy.
- `n` larger than the nesting depth: fully flattened.
- Empty subarrays: `[[]]` with `n = 1` becomes `[]`.
- Empty input: returns `[]` (or the input itself for `n = 0`).
- Very long subarrays: `push(...array)` can exceed the engine's argument limit and throw `RangeError`; an explicit loop avoids it.
- Depth up to `1000` and `n` up to `1000`: recursion is bounded by `min(n, depth)` levels.
