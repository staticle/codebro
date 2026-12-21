Given an integer array `arr` and a function `fn(n, i)`, return the array with `fn` applied to every element - the semantics of `Array.map`, which must not be used. The function receives the value and its index, and the result must have exactly the input's length. The naive traps are dropping the index argument and, in an in-place version, confusing an element already overwritten with its original.

## Approach

The reference transforms in place:

1. For `i` from 0 to `n - 1`, compute `fn(arr[i], i)`.
2. Store it back into `arr[i]`.
3. Return `arr`.

Because `fn` is only promised the current element and index - never the array - overwriting positions behind the cursor is unobservable to it: position `i` is read before it is written, and later iterations only read positions greater than `i`, which are still original.

```text
map(arr, fn):
    for i = 0 to length(arr) - 1:
        arr[i] = fn(arr[i], i)
    return arr
```

Invariant: before iteration `i`, `arr[0 .. i-1]` holds the transformed values and `arr[i .. n-1]` holds the originals. Iteration `i` reads `arr[i]` (still original), computes the transformation and writes it back, extending the transformed prefix by one. After `n` iterations every position satisfies `arr[i] = fn(original[i], i)`, which is exactly the required mapping, and the length never changes. A variant that allocates `ans[i] = fn(arr[i], i)` satisfies the same invariant with a separate output and additionally leaves the caller's array intact.

## Complexity

- **Time:** `O(n)` - one call to `fn` per element.
- **Space:** `O(1)` extra for the in-place version (the output is the input); `O(n)` for an out-of-place variant.

## Edge cases

- Empty array: returns `[]` without calling `fn`.
- Index-using functions: `(n, i) => n + i` on `[1,2,3]` gives `[1,3,5]`.
- Functions ignoring their arguments: constant results such as `[42,42,42]`.
- Large and negative values: the loop does no arithmetic of its own.
- Aliasing: the in-place reference mutates the caller's array; if the caller still needs the originals, build a new array instead.
- The result always has the input's length - unlike filter, nothing is dropped.
- `fn` is called in increasing index order, so side effects observe the mutations made so far.
