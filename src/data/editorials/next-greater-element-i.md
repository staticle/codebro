For every value of `nums1` we must find its first strictly greater element to the right inside `nums2`; all values are distinct and `nums1` is a subset of `nums2`. The straightforward solution is to locate each query in `nums2` and scan right, which is $O(n \cdot m)$ - fine for the given $1000$ bound, but the follow-up asks for $O(n + m)$. The trap is a left-to-right stack that resolves elements when a bigger one arrives but forgets that everything left on the stack at the end has no greater element and must map to `-1`.

## Approach

Scan `nums2` from right to left, keeping a monotonic stack of candidate values:

- For the current value `x`, pop every stack top smaller than `x`. Such a value can never be the next greater element of anything to the left: `x` is greater and closer.
- If the stack is non-empty after popping, its top is the nearest value to the right that is greater than `x`; record `nxt[x] = top`.
- Push `x` so it can answer queries further left.

Then translate `nums1` through `nxt`, defaulting to `-1`.

```text
stk = []
nxt = {}
for x in reverse(nums2):
    while stk and stk[-1] < x:
        stk.pop()
    if stk:
        nxt[x] = stk[-1]
    stk.append(x)
return [nxt.get(v, -1) for v in nums1]
```

The invariant after processing a suffix of `nums2` is that the stack holds a strictly decreasing sequence of values, and no element of that suffix that is greater than the current `x` was discarded. Popping only removes values `<= x`, and `x` itself is a closer, at-least-as-large replacement for all of them. Hence, if a greater element exists to the right, some one survives on the stack, and the top is the closest surviving one. Suppose there were a greater element between `x` and the top: it was processed earlier; if still on the stack it would sit above the top, and if it was popped, the popper was closer and at least as large, so a closer greater element would still be on the stack - a contradiction. Therefore the top is exactly the first greater element, and an empty stack means none exists. The map is queried only for values present in `nums2`, so every lookup is exact.

## Complexity

- **Time:** $O(n + m)$ - each element of `nums2` is pushed and popped at most once, and each query is one hash lookup.
- **Space:** $O(n + m)$ for the stack, the map and the output.

## Edge cases

- `nums1` has one element: the answer has one entry.
- No greater element anywhere (for example `nums2` decreasing): the stack ends non-empty but no query pops it, so those values default to `-1`.
- `nums2` increasing: each value is popped by the next one, and only the last survives.
- The query is the last element of `nums2`: nothing is to its right, so `-1`.
- Negative values: comparisons are numeric and the map handles them directly.
