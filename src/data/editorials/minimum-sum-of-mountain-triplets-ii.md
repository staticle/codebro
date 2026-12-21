You are given an array of up to $10^5$ positive integers and must find indices $i < j < k$ with `nums[i] < nums[j]` and `nums[k] < nums[j]`, minimizing `nums[i] + nums[j] + nums[k]`. Trying every triple is $O(n^3)$, and even fixing the peak and scanning both sides is $O(n^2)$ - far too slow at this size. The structure worth exploiting is that once the peak $j$ is fixed, the two sides are independent: the best $i$ is simply the smallest value to the left of $j$, and the best $k$ the smallest value to its right.

## The key observation

For a fixed peak $j$, any mountain with that peak has sum at least `minLeft(j) + nums[j] + minRight(j)`, where `minLeft(j)` is the minimum of `nums[0..j-1]` and `minRight(j)` the minimum of `nums[j+1..]`. If both minima are strictly below `nums[j]`, the positions where they occur form a valid triplet achieving exactly that bound. So it suffices to evaluate this bound for every $j$.

`minLeft` is available on a left-to-right sweep; `minRight` is precomputed once as a suffix-minimum array.

## Approach

Build `right` with `right[i] = min(nums[i..n-1])` and a sentinel `right[n] = infinity`. Then sweep left to right with `left = infinity`: before processing index $j$, `left` holds the minimum of `nums[0..j-1]`. If `left < nums[j]` and `right[j+1] < nums[j]`, update the answer with `left + nums[j] + right[j+1]`. Afterwards fold `nums[j]` into `left`.

```text
right[n] = infinity
for i from n-1 down to 0:
    right[i] = min(right[i+1], nums[i])
ans = infinity
left = infinity
for j from 0 to n-1:
    x = nums[j]
    if left < x and right[j+1] < x:
        ans = min(ans, left + x + right[j+1])
    left = min(left, x)
return -1 if ans == infinity else ans
```

The invariant is that at the top of iteration $j$, `left` equals the minimum of the prefix before $j$ and `right[j+1]` the minimum of the suffix after it. Every mountain has some peak $j$; its left arm is at least `left` and its right arm at least `right[j+1]`, so its sum is at least the candidate evaluated at $j$. Conversely, whenever the candidate passes the strict inequalities, the argmin positions on both sides realize it. Hence the minimum over all $j$ is exactly the minimum mountain sum, and `infinity` means none exists.

## Complexity

- **Time:** `O(n)` - one backward pass for suffix minima, one forward pass for the answer.
- **Space:** `O(n)` - the suffix-minimum array (the left minimum is a single variable).

## Edge cases

- Strict inequalities matter: equal values on an arm do not form a mountain, so `left < x` and `right[j+1] < x` are both required.
- A strictly increasing or strictly decreasing array has no mountain and returns `-1`.
- The first and last positions can never be peaks, since an arm would be empty; the `infinity` sentinel handles them.
- All values are positive and at most $10^8$, so a sum is at most about $3 \cdot 10^8$; the sentinel must be larger than any real sum.
