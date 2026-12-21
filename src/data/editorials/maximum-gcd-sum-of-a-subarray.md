We need the largest value of `(sum of subarray) * (gcd of subarray)` over all subarrays with at least `k` elements. With `n` up to `10^5`, enumerating all subarrays is `O(n^2)` - around `10^10` operations - so the naive double loop is out. The saving fact is that a subarray's gcd can only shrink as the subarray grows, and every strict change divides the gcd by at least two: at any end index there are at most `O(log A)` distinct gcd values, where `A = max(nums) <= 10^6`. So we can keep all distinct gcds of subarrays ending at each position, with the earliest start that produces each.

## Approach

- Build prefix sums `s`, so the sum of `nums[j..i]` is `s[i+1] - s[j]` in constant time.
- Keep `f`, a list of `(start, gcd)` pairs for subarrays ending at the previous index. Entries are ordered by increasing start, so their gcds are non-decreasing (a shorter subarray has a multiple of the longer one's gcd), and each distinct gcd appears once, paired with the smallest start that achieves it.
- For each `i` with value `v`, fold `v` into `f`: for every `(j, x)` compute `y = gcd(x, v)` and append `(j, y)` only when it differs from the last appended gcd. Equal gcds sit next to each other, so this collapses runs while keeping the earliest start.
- Append `(i, v)` (the single-element subarray) and evaluate every remaining pair: if `i - j + 1 >= k`, update the answer with `(s[i+1] - s[j]) * x`.

```text
s = prefix sums of nums
f = []
ans = 0
for i, v in enumerate(nums):
    g = []
    for (j, x) in f:
        y = gcd(x, v)
        if g is empty or g.last.gcd != y:
            g.append((j, y))
    f = g
    f.append((i, v))
    for (j, x) in f:
        if i - j + 1 >= k:
            ans = max(ans, (s[i + 1] - s[j]) * x)
return ans
```

After iteration `i`, `f` holds every distinct gcd of a subarray ending at `i`, each with the smallest start producing it. This follows by induction: the gcd of `nums[j..i]` is `gcd(gcd(nums[j..i-1]), v)`, and collapsing consecutive equal values keeps the first, hence earliest, `j` for each distinct gcd. For a fixed gcd `x`, the sum is largest at the smallest start because all values are positive, and the length condition `i - j + 1 >= k` is also easiest to satisfy there; if the earliest start is too short, every later start is shorter still. Any real subarray ending at `i` has some gcd `x` and a start `j'` at or after the stored start, so its score is at most the stored score and its length is no longer. Thus no candidate is missed and every candidate is a real subarray, so the maximum is exact. Each step processes at most `O(log A)` pairs.

## Complexity

- **Time:** `O(n log A)` - at most `O(log A)` distinct gcds per position, each folded once.
- **Space:** `O(n)` for the prefix sums and `O(log A)` for `f`.

## Edge cases

- `k = 1`: every single element is considered; the answer is at least `max(nums[i]^2)`.
- `k = n`: only the whole array qualifies.
- All elements equal: one gcd entry survives per position.
- The product can reach `10^5 * 10^6 * 10^6 = 10^17`, so the accumulator must be 64-bit (the Java reference uses `long`).
- A single element with `k = 1` returns `nums[0] * nums[0]`.
