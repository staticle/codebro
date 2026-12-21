An integer `k` is sortable when `k` divides `n` and rotating each consecutive block of length `k` - in any direction, any number of times - can produce a non-decreasing array. The task sums every sortable `k`. With `n` up to `10^5`, trying rotation combinations is exponential (`k^(n/k)` possibilities), and sorting each block in isolation is not enough: blocks occupy fixed positions, so they must also be ordered relative to one another.

## The key observation

Two independent facts decide a candidate `k`. First, a block can be rotated into non-decreasing order exactly when it has at most one cyclic descent - a position `j` inside the block with `nums[j-1] > nums[j]`, plus the wrap edge `nums[end] > nums[start]`. Zero descents mean it is already sorted; one descent means rotating to start right after it works. Second, because block order is fixed, every element left of a block must be at most every element from that block rightward: `pref_max[start] <= suff_min[start]` at every block start.

## Approach

Precompute three prefix arrays: running max, running min from the right, and a running count of descents. Then `check(k)` walks the `n / k` blocks in `O(1)` per block: count internal descents via the prefix array, add the wrap descent, and compare the prefix max with the suffix min at the block start. Divisors are enumerated in pairs `i` and `n / i` up to `sqrt(n)`, each checked once.

```text
pref_max[i+1] = max(pref_max[i], nums[i])
suff_min[i] = min(nums[i], suff_min[i+1])
pref_drop[i] = number of j in 1..i with nums[j-1] > nums[j]

check(k):
    for start in 0, k, 2k, ...:
        end = start + k - 1
        drops = pref_drop[end] - pref_drop[start]
        if nums[end] > nums[start]: drops += 1
        if drops > 1: return false
        if pref_max[start] > suff_min[start]: return false
    return true

ans = 0
for i in 1 .. sqrt(n):
    if n % i == 0:
        if check(i): ans += i
        if i != n / i and check(n / i): ans += n / i
return ans
```

Rotation preserves the cyclic order of a block, and a cyclic sequence is rotatable into non-decreasing order iff at most one cyclic descent exists, so the descent count is an exact test. The prefix-max/suffix-min comparison at each block start is equivalent to "max of each block ≤ min of the next block" by transitivity across every split point, which is exactly the condition for locally sorted blocks to concatenate into a globally sorted array. Every divisor is tested exactly once, so the sum counts each sortable `k` once. For `[3,1,2]`: `k = 1` fails the boundary test at start 1 (prefix max 3 exceeds suffix min 1), while `k = 3` rotates the single block into `[1,2,3]`, giving answer 3. For `[5,8]` both divisors pass, giving 3.

## Complexity

- **Time:** `O(n / k)` per check; summed over all divisors this is the sum of `n / k`, i.e. `sigma(n)`, plus `O(sqrt(n))` to enumerate divisors - comfortably fast for `n <= 10^5`.
- **Space:** `O(n)` for the three prefix arrays.

## Edge cases

- Already-sorted arrays pass every divisor: no block has a descent and every boundary is non-violating, so the answer is `sigma(n)`.
- Strictly decreasing arrays fail most `k` on descents or boundaries; `k = n` still needs at most one cyclic descent.
- Duplicates: descents are strict `>`, so equal neighbors never block a rotation.
- `n = 1`: only `k = 1`, trivially sortable, answer 1.
- Values up to `10^5` only feed comparisons; no arithmetic on them is needed.
