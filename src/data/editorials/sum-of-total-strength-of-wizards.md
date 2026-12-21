We need the sum over all subarrays of `min(subarray) * sum(subarray)`, modulo $10^9+7$, with $n \le 10^5$; enumerating subarrays is $O(n^2)$ at best, too slow. The trap after optimizing is double counting: when the minimum appears several times in a subarray, it must still be attributed to exactly one position. The reference resolves this with asymmetric tie-breaking in its two monotonic-stack passes.

## The key observation

Attribute each subarray to its leftmost occurrence of the minimum. For index `i`, let `left[i]` be the nearest index on the left with a strictly smaller value, and `right[i]` the nearest index on the right with a smaller or equal value. Then the subarrays attributed to `i` are exactly those with `l` in `(left[i], i]` and `r` in `[i, right[i])`: the asymmetric tie rule (`>=` popping forward, `>` popping backward) makes `i` the leftmost minimum of exactly those subarrays, and every subarray has one.

## Approach

1. Forward pass with a stack: pop while the top is `>=` the current value; the new top is `left[i]` (or -1).
2. Backward pass: pop while the top is `>` the current value; the new top is `right[i]` (or $n$).
3. Build prefix sums `s` and double prefix sums `ss` (`ss[k+1] = ss[k] + s[k]`).
4. For each `i`, with `l = left[i] + 1`, `r = right[i] - 1`, add $v \cdot (a - b)$ to the answer, where `a = (i - l + 1) * (ss[r + 2] - ss[i + 1])` and `b = (r - i + 1) * (ss[i + 1] - ss[l])`.

The identity behind `a` and `b`: for fixed `i`, the sum of subarray sums over all `l' in [l, i]` and `r' in [i, r]` is

$$\sum_{l'}\sum_{r'} (s[r'+1] - s[l']) = (i-l+1)\sum_{r'=i}^{r} s[r'+1] - (r-i+1)\sum_{l'=l}^{i} s[l']$$

and each range of prefix sums is a difference of double prefix sums.

```text
left = stack pass over strength, popping >=
right = stack pass backwards, popping >
s[0] = 0; s[k+1] = s[k] + strength[k]
ss[0] = 0; ss[k+1] = ss[k] + s[k]
ans = 0
for i, v in strength:
    l = left[i] + 1, r = right[i] - 1
    a = (i - l + 1) * (ss[r + 2] - ss[i + 1])
    b = (r - i + 1) * (ss[i + 1] - ss[l])
    ans = (ans + v * (a - b)) mod (1e9 + 7)
return ans
```

Correctness: each subarray contributes `min * sum`, and by the attribution rule its unique leftmost minimum `i` lies inside the span and the subarray is counted in `i`'s rectangle; conversely every rectangle pair `(l', r')` has `i` as its leftmost minimum, so using `v` as the multiplier is right. The rectangle sum is computed exactly by the prefix identity, so summing `v * (a - b)` over `i` gives the total, reduced modulo $10^9+7$ at every step.

## Complexity

- **Time:** `O(n)` - two stack passes, two prefix passes and one formula pass.
- **Space:** `O(n)` - `left`, `right` and the two prefix arrays.

## Edge cases

- All values equal: each right span ends at its own index, so the leftmost minimum owns every subarray ending there, and each subarray is counted once.
- Strictly increasing: each index is the minimum of the subarrays starting at it.
- Single element: contributes $v^2$.
- Negative intermediate modulo: normalize with `+ mod` (Java) or rely on Python's non-negative `%`.
- Values up to $10^9$: prefix sums and products overflow 32-bit, so use 64-bit before reducing.
