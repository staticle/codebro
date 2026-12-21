Start with an empty array. For each `i` from left to right, insert `nums[i]` at position `index[i]`. Return the final array. The guarantee `index[i] <= i` means the position always exists.

The naive trap is overthinking it - trying to precompute final positions or sorting the pairs. The rules already describe a simple simulation: a dynamic array with insert-at-index does exactly what is asked, shifting the tail right.

## Approach

1. Keep an empty dynamic array `target`.
2. For each `i`, insert `nums[i]` at `index[i]`, shifting existing elements from that position onward one slot right. This is literally Python's `list.insert` or Java's `ArrayList.add(index, value)`.
3. Return `target`.

```text
target = []
for i in 0 .. n-1:
    insert nums[i] into target at position index[i]
return target
```

After processing the first `i` pairs, `target` is exactly the array the rules produce for those pairs. Inserting the next value at its required index extends that by one step, and `index[i] <= i` guarantees the index is at most the current length, so the insertion is always valid. By induction the final array is the required one.

For much larger `n`, the same result can be built in $O(n \log n)$ by walking the pairs backwards with a Fenwick tree: an element inserted at position `p` is pushed right by every later insertion whose index is at most its current position, so the final slot of each element is its index plus the number of later insertions at or before it. With $n \le 100$ the direct simulation is smaller and clearer.

## Complexity

- **Time:** $O(n^2)$ worst case - each insertion shifts up to $O(n)$ elements; with $n \le 100$ that is at most $10^4$ moves.
- **Space:** $O(n)$ for the target array.

## Edge cases

- `index[i] = i`: an append, no shifting.
- `index[i] = 0`: everything current shifts right, so later values land in front.
- Repeated indices: the later insertion sits before the earlier one at the same index, exactly as the rules dictate.
- `n = 1`: returns `[nums[0]]`.
