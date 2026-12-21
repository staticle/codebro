Each round replaces the array by adjacent sums modulo 10, one element shorter, until a single digit remains. `n` is at most 1000, so the plain simulation that allocates a fresh array per round already fits, but it wastes a quadratic amount of memory. The reference keeps everything in one array. The modulo is the other subtlety: reducing every round is safe because the final value is what matters modulo 10, and `(a + b) % 10` is all the process ever needs.

## Approach

Run the rounds in place. For `k = n-1` down to `1`, the first `k+1` entries of `nums` still hold the current row; overwrite the first `k` of them, left to right, with `nums[i] = (nums[i] + nums[i+1]) % 10`. Writing left to right is what makes this safe: when position `i` is overwritten, position `i+1` still holds its old value, and it is only overwritten in the next inner iteration, after it has been read. After the round `k = 1`, `nums[0]` is the triangular sum.

```text
for k = n-1 down to 1:
    for i = 0 to k-1:
        nums[i] = (nums[i] + nums[i+1]) % 10
return nums[0]
```

The invariant is that before the iteration with parameter `k`, the first `k+1` entries of `nums` are the row of length `k+1` produced by the process. The base case is `k = n-1`: the input itself. The inner loop computes every adjacent sum of that row, so afterwards the first `k` entries are the next row, one shorter, and the invariant holds for `k-1`. When `k` reaches 1, the only remaining entry is the answer. Equivalently the answer is $\sum_i \binom{n-1}{i} \cdot nums[i] \bmod 10$ by Pascal's identity, but the simulation avoids computing large binomial coefficients.

## Complexity

- **Time:** `O(n^2)` - about `n^2 / 2` additions and modulos, roughly 500 thousand for `n = 1000`.
- **Space:** `O(1)` extra - the input array is reused.

## Edge cases

- `n = 1`: the outer loop never runs and `nums[0]` is returned.
- Every entry is a single digit, and the modulo keeps each entry in `0..9`, so entries never grow.
- Sums wrap: `9 + 9 = 18` becomes 8, as required.
- Leading zeros in the row are fine - they are ordinary values.
- `n = 1000`: comfortably fast.
