Sum the minimum of every contiguous subarray, modulo $10^9+7$. There are $O(n^2)$ subarrays - $n = 3\cdot10^4$ gives about 450 million - so computing each minimum independently is too slow. Instead of summing over subarrays, flip the view: let each element contribute its value once for every subarray in which it is the minimum.

## The key observation

For index `i`, the subarrays where `arr[i]` is the chosen minimum have left end in `(left[i], i]` and right end in `[i, right[i])`, where `left[i]` is the nearest index to the left with a strictly smaller value and `right[i]` is the nearest index to the right with a value less than or equal. Both are found with a monotonic stack. The asymmetry (`<` on the left, `<=` on the right) is deliberate: when equal minima appear, the rightmost occurrence owns the subarray, so nothing is counted twice.

## Approach

- Fill `left` with `-1` and `right` with `n`.
- Scan left to right with a stack, popping while the top value is `>= arr[i]`; the remaining top is `left[i]`.
- Scan right to left, popping while the top value is `> arr[i]`; the remaining top is `right[i]`.
- Sum `(i - left[i]) * (right[i] - i) * arr[i]` modulo $10^9+7$, using 64-bit intermediates.

```text
left = [-1]*n
right = [n]*n

stack = []
for i in 0..n-1:
    while stack and arr[stack.top] >= arr[i]: pop
    if stack: left[i] = stack.top
    push i

stack = []
for i in n-1..0:
    while stack and arr[stack.top] > arr[i]: pop
    if stack: right[i] = stack.top
    push i

ans = 0
for i in 0..n-1:
    ans += (i - left[i]) * (right[i] - i) * arr[i]
    ans %= mod
return ans
```

Take any subarray `[l, r]` and let `i` be the rightmost occurrence of its minimum. Then `left[i] < l`, since nothing in `[l, i)` is strictly smaller, and `right[i] > r`, since nothing in `(i, r]` is smaller or equal. So `[l, r]` is counted for `i`. If `i` is not the rightmost minimum, an equal value lies to its right inside the subarray, forcing `right[i] <= r`; if `i` is not a minimum, a smaller value forces one of the bounds inward. Hence each subarray is counted exactly once, by its rightmost minimum, and the weighted sum equals the sum of minimums. Each index is pushed and popped at most once per pass.

## Complexity

- **Time:** `O(n)` - two linear stack scans plus one linear sum.
- **Space:** `O(n)` for the two arrays and the stack.

## Edge cases

- A single element: `left = -1`, `right = 1`, contribution is the element itself.
- All equal values: the tie rule gives each subarray to its rightmost element, and the total is the value times `n(n+1)/2`.
- Strictly increasing: every `right` is `n`, so long subarrays are attributed to their smallest, leftmost element.
- Products reach about $(3\cdot10^4)^2 \cdot 3\cdot10^4 \approx 2.7\cdot10^{13}$, so the accumulation needs 64-bit arithmetic before the modulo.
- The modulo is applied per element, keeping the running sum bounded.
