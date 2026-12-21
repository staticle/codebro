Given a binary array `nums` and an integer `k`, a k-bit flip toggles every bit of one contiguous window of length `k`. Find the minimum number of flips that turns the whole array into ones, or `-1` if that is impossible. The length can reach `10^5`, so searching over subsets of windows or over array states is hopeless. Even the natural greedy - scan left to right and flip whenever a zero is seen - needs care: naively toggling `k` cells per flip costs `O(nk)`, and it is not obvious that flipping at the first zero is optimal.

## Approach

1. A flip started at `i` toggles exactly positions `i..i+k-1`. Two flips of the same window cancel, so a minimal solution uses each window start at most once.
2. Scan left to right. When index `i` is reached, windows starting before `i` have already been decided, and no window starting after `i` can touch it. The only remaining choice for `i` is whether to start a window there.
3. Keep `s`, the number of active flips covering `i`. The effective bit is `nums[i] XOR (s % 2)`, which is zero exactly when `s % 2 == nums[i]`; then a flip at `i` is forced.
4. If a forced flip would run past the end (`i + k > n`), return `-1`.
5. Maintain `s` with a difference array `d`: starting a flip does `d[i] += 1` and `d[i+k] -= 1`, so the prefix sum of `d` at `i` is the active count.

```text
minKBitFlips(nums, k):
    n = length(nums)
    d = array of n + 1 zeros
    s = 0; ans = 0
    for i from 0 to n - 1:
        s += d[i]
        if s % 2 == nums[i]:
            if i + k > n: return -1
            d[i] += 1
            d[i + k] -= 1
            s += 1
            ans += 1
    return ans
```

Let `f[i]` be 1 when the algorithm flips at `i`. A position `i` ends as `nums[i] XOR (parity of f[j] over windows covering i)`, so a valid solution must satisfy, for every `i`, `sum(f[j] for j in [max(0, i-k+1), i]) ≡ 1 - nums[i] (mod 2)`. These equations are triangular: the one for `i` contains `f[i]` with coefficient 1 and only earlier variables otherwise. Hence `f[i]` is uniquely determined by the earlier choices, and the greedy computes exactly that forced value. If any solution exists, it is this one, and it is minimal because each window start is used at most once. When a forced flip does not fit, no solution exists: the equation for `i` cannot be satisfied by a later start (outside the array) and earlier starts are already fixed. The difference array reproduces `s` exactly, so the parity test is the parity of active flips.

## Complexity

- **Time:** `O(n)` - one pass with constant work per index.
- **Space:** `O(n)` for the difference array (`O(1)` extra if the input array itself is used to mark flips).

## Edge cases

- All ones: `0` flips.
- `k = 1`: one flip per zero.
- `k = n`: `0` for all ones, `1` for all zeros, `-1` for a mixed array.
- A zero within the last `k-1` positions while a flip is still needed: `-1`.
- `k > n`: no flip fits, so `0` for all ones and `-1` otherwise.
