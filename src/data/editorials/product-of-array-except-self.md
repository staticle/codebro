For each index, return the product of every other element, in $O(n)$ time and without division. Length reaches $10^5$ and values include zero and negatives; prefix and suffix products are guaranteed to fit 32 bits. The naive trap is dividing the total product by `nums[i]` - forbidden, and broken by zeros - or recomputing each answer in $O(n^2)$. A second trap is allocating separate prefix and suffix arrays when the output array alone suffices.

## Approach

The reference solution does two passes over the output array. First, left to right, keep a running `left` product of everything before the current index: write `ans[i] = left`, then `left *= nums[i]`. Now `ans[i]` is the product of the prefix strictly before `i`. Second, right to left, keep a running `right` product of everything after the current index: multiply `ans[i] *= right`, then `right *= nums[i]`. After this, `ans[i]` is prefix times suffix - exactly the product of all elements except `nums[i]`.

```text
left = right = 1
for i in 0 .. n - 1:
    ans[i] = left
    left *= nums[i]
for i = n - 1 down to 0:
    ans[i] *= right
    right *= nums[i]
return ans
```

Why is it exact? After the first pass, $ans[i] = \prod_{j<i} nums[j]$ by induction on `i`. After the second pass, $ans[i] = \left(\prod_{j<i} nums[j]\right)\left(\prod_{j>i} nums[j]\right)$, since `right` equals the suffix product when index `i` is processed. That is the full product divided by `nums[i]` conceptually, but computed without division and without a zero special case: if a zero lies outside `i`, the answer is zero; if the zero is at `i`, the answer is the product of all the nonzero elements. Negative signs multiply out naturally.

## Complexity

- **Time:** $O(n)$ - exactly two passes.
- **Space:** $O(1)$ extra beyond the output array, which the problem does not count.

## Edge cases

- A single zero: its own position gets the product of the rest, every other position gets zero.
- Two or more zeros: every answer is zero.
- All negative values: the sign is negative exactly when `n - 1` is odd.
- `n = 2`: each answer is the other element.
- Values of `1`: no effect, the passes remain correct.
