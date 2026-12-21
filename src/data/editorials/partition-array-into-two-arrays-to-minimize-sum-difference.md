You are given an array of $2n$ integers and must split it into two arrays of $n$ each, minimizing the absolute difference of their sums. With $n \le 15$ there are $\binom{2n}{n}$ splits - about 155 million at $n = 15$ - so enumerating partitions directly is too slow; but $2^n = 32768$ half-subsets are cheap.

## The key observation

Put each element in array A or B. If A gets sign $+1$ and B sign $-1$, the difference is $|\sum \pm \text{nums}[i]|$, and the size constraint says exactly $n$ signs are positive. Split the array into two halves of $n$: if the first half chooses `i` positives, the second must choose `n - i`. Enumerating each half's subsets and matching counts by complement turns the search into $n+1$ one-dimensional nearest-value problems.

## Approach

For each half enumerate all $2^n$ masks. For a mask, add the chosen elements and subtract the rest, tracking the signed sum and the number of positives; store the sum in a set keyed by that count. Then for each `i`:

- sort the sums of the first half with `i` positives and of the second half with `n - i` positives;
- for every `a` in the first list, binary search the second list for the position closest to `-a`, and check that position and its predecessor.

```text
n = len(nums) / 2
f, g = maps count -> set of sums
for mask in 0..2^n - 1:
    s = s1 = cnt = cnt1 = 0
    for j in 0..n - 1:
        if mask has bit j:
            s += nums[j];     cnt += 1
            s1 += nums[n + j]; cnt1 += 1
        else:
            s -= nums[j]
            s1 -= nums[n + j]
    f[cnt].add(s)
    g[cnt1].add(s1)

ans = infinity
for i in 0..n:
    A = sorted(f[i]), B = sorted(g[n - i])
    for a in A:
        pos = clamp(lower_bound(B, -a), 0, len(B) - 1)
        ans = min(ans, |a + B[pos]|)
        if pos > 0:
            ans = min(ans, |a + B[pos - 1]|)
return ans
```

Every partition corresponds to a sign vector with exactly $n$ positives, and conversely. The enumeration covers all sign vectors of each half, grouped by positive count, so pairing `i` with `n - i` visits exactly the vectors with $n$ positives overall - every partition, without repetition. For a fixed `a`, the function $b \mapsto |a + b|$ is V-shaped with its minimum near $b = -a$; the closest element of the sorted second list is either the lower-bound position or the one before it, and both are checked. Taking the minimum over all `a` and all count splits therefore returns the true minimum over all partitions.

## Complexity

- **Time:** $O(n \cdot 2^n \log 2^n)$ - subset enumeration plus binary searches; with $n \le 15$ this is small.
- **Space:** $O(2^n)$ - the sum sets.

## Edge cases

- `n = 1`: two elements, so the difference is `|nums[0] - nums[1]|`.
- Negative values: sums may be negative; sets and binary search handle them directly.
- Duplicated values: sets collapse equal sums, which is fine because only the sum matters.
- Answer 0: an exact split exists, as in `[2,-1,0,4,-2,-9]`.
- All values equal: every split has difference 0.
