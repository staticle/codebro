You must replace exactly one element of `nums` with its square, then report the largest sum of a non-empty subarray of the result. The operation is mandatory even for a single element or an all-negative array, and the subarray is chosen after the replacement. With `n` up to `10^5`, trying every subarray against every squared position is at best `O(n^2)`, so one linear pass is needed.

The naive trap is to find the maximum subarray first and then square its largest element. Squaring a negative element can rescue a prefix that looked terrible: in `[2,-1,-4,-3]` the best plain subarray is `[2]`, yet squaring `-4` gives `2 + (-1) + 16 = 17`.

Since $x^2 \ge x$ for every integer $x$, an optimal solution never needs the operation outside its subarray: if it were outside, the chosen subarray would be a plain subarray, and squaring one of its elements would not lower its sum. So it is safe to require the squared element to lie inside the subarray.

## Approach

Kadane's algorithm with two states, both describing subarrays ending at the current index:

- `f` - best sum ending here with no squaring used.
- `g` - best sum ending here with exactly one squaring used.

For each `x`:

- `f' = max(f, 0) + x` - extend the best no-square subarray when it helps, otherwise restart at `x`.
- `g' = max(max(f, 0) + x*x, g + x)` - either square `x` (arriving from the best no-square prefix, possibly empty) or extend a subarray that already used its square.
- `ans = max(ans, f', g')`.

Taking `max(f, 0)` is what lets the squared element be the first element of its subarray. `f` is auxiliary: since `x*x >= x`, `g` is never below `f`, but the reference tracks both and takes the maximum.

```text
f = 0
g = 0
ans = -infinity
for x in nums:
    f2 = max(f, 0) + x
    g2 = max(max(f, 0) + x * x, g + x)
    f, g = f2, g2
    ans = max(ans, f, g)
return ans
```

After index `i`, `f` is the maximum sum of a subarray ending at `i` with no squared element, and `g` with exactly one: the two transitions enumerate exactly those cases (the square is at `i`, or it was earlier), so the invariant holds by induction. Every non-empty subarray ends at some index, so `ans` is the maximum over all valid choices. Both states always include `x`, so no empty subarray is ever counted.

## Complexity

- **Time:** $O(n)$ - one pass with constant work per element.
- **Space:** $O(1)$ - two running values plus the answer.

## Edge cases

- Single element: there is no choice, the element must be squared (`[9186]` gives `84382596`).
- All negative: the square of the most negative element usually dominates, possibly plus neighbours (`[-7471,-5477]` gives `55815841`).
- Zeros: `0*0 = 0`, so squaring is neutral.
- Large magnitudes: a square reaches `10^8`, and a long positive run can push the sum past 32 bits; the C reference accumulates in `long long`.
- Exactly one operation: leaving the operation unused is not a valid answer, which is why `g` is the state that matters.
