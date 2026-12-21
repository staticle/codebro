A subarray's min-product is its smallest element multiplied by its sum, and we need the largest min-product over all non-empty subarrays. The answer is reduced modulo $10^9+7$ only after the maximum is chosen. With up to $10^5$ entries, checking every subarray is the naive trap: there are $O(n^2)$ of them. Positivity is the constraint that matters: once a minimum is fixed, extending the subarray can only increase its sum, so the best subarray for that minimum is the widest one in which it remains the minimum.

## Approach

For each index `i`, find how far a subarray can extend while `nums[i]` is still a minimum. The left boundary is the nearest index with a strictly smaller value; the right boundary is the nearest index with a value less than or equal to `nums[i]`. The asymmetric comparison is deliberate: equal values are assigned to the rightmost occurrence, so equal-valued intervals are not counted twice while every subarray's minimum is still represented.

Both boundaries come from monotonic stacks. Scanning left to right, pop while the stack top is at least the current value; the remaining top is the previous strictly smaller index. Scanning right to left, pop while the top is strictly greater; the remaining top is the next smaller-or-equal index.

A prefix sum array then gives the sum of `(left[i], right[i])` in constant time. Evaluate `nums[i]` times that sum for every index, keep the maximum in 64-bit arithmetic, and apply the modulus at the end.

```text
left = [-1] * n
right = [n] * n
stack = []

for i in 0 .. n-1:
    while stack not empty and nums[stack.top] >= nums[i]:
        stack.pop()
    if stack not empty:
        left[i] = stack.top
    stack.push(i)

stack.clear()

for i in n-1 .. 0:
    while stack not empty and nums[stack.top] > nums[i]:
        stack.pop()
    if stack not empty:
        right[i] = stack.top
    stack.push(i)

prefix[0] = 0
for i in 0 .. n-1:
    prefix[i+1] = prefix[i] + nums[i]

best = 0
for i in 0 .. n-1:
    total = prefix[right[i]] - prefix[left[i] + 1]
    best = max(best, nums[i] * total)

return best mod (10^9 + 7)
```

For each `i`, the open interval `(left[i], right[i])` contains `i`, every value inside is at least `nums[i]`, and the boundaries prevent any smaller value from being included. Thus `nums[i]` is exactly the minimum of that subarray, so each candidate is a real min-product.

Conversely, take any non-empty subarray and let `x` be its minimum. Choose the rightmost occurrence `i` of `x` in that subarray. No smaller value lies inside it, and no equal value lies to the right of `i`, so the subarray is contained in `(left[i], right[i])`. Positivity makes the containing interval's sum at least the subarray's sum, hence its min-product is at least the subarray's. The maximum over all candidates therefore equals the global maximum.

## Complexity

- **Time:** `O(n)` - each index is pushed and popped at most once in each stack pass, and the prefix-sum and evaluation loops are linear.
- **Space:** `O(n)` for the two boundary arrays, the stack, and the prefix sums.

## Edge cases

- A single element: both boundaries are empty, so the answer is that value squared.
- All values equal: the rightmost equal element gets the full interval, and the others get shorter intervals; the full one dominates because all values are positive.
- Monotone input: one boundary is an array edge, and the stacks stay linear.
- Large values: accumulate the product in 64 bits before the modulo.
- The modulo is applied only after the maximum is found; reducing candidates early would compare the wrong numbers.
