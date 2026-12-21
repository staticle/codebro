Count index pairs `i < j` with `nums[i] + rev(nums[j]) == nums[j] + rev(nums[i])`, modulo `10^9 + 7`, where `rev` drops leading zeros (`rev(120) = 21`). The trap is checking every pair - `O(n^2)` with `n` up to `10^5` - or reversing through strings on every comparison.

## The key observation

Move both reversal terms to one side: `nums[i] - rev(nums[i]) == nums[j] - rev(nums[j])`. The condition depends only on the value `key(x) = x - rev(x)`, not on the pair. So all indices sharing a key are mutually nice, and a group of `v` indices contributes `v(v-1)/2` pairs.

## Approach

- Compute `rev(x)` with a digit loop: pop the last digit, push it onto the result.
- Count how many entries have each key in a hash map.
- Sum `v(v-1)/2` over all group sizes and reduce modulo `10^9 + 7`.

```text
function rev(x):
    y = 0
    while x > 0:
        y = 10 * y + x mod 10
        x = x div 10
    return y

counts = {}
for x in nums:
    counts[x - rev(x)] += 1

ans = 0
for v in counts.values():
    ans += v * (v - 1) / 2
return ans mod (10^9 + 7)
```

The rearrangement is an equivalence: `nums[i] + rev(nums[j]) == nums[j] + rev(nums[i])` iff `nums[i] - rev(nums[i]) == nums[j] - rev(nums[j])`. Hence a pair is nice exactly when its entries share a key, and every unordered pair inside a group of size `v` is counted once by `v(v-1)/2`. Summing over groups counts each nice pair exactly once. The loop for `rev` computes the decimal reversal and naturally drops trailing zeros of `x`, because they become leading zeros of `y`.

## Complexity

- **Time:** `O(n * d)` where `d <= 10` is the number of digits - one reversal and one hash operation per element.
- **Space:** `O(n)` - the count map.

## Edge cases

- `x = 0`: `rev(0) = 0`, key 0.
- A single element: no pairs, returns 0.
- Trailing zeros, e.g. `120`: reversal 21, key 99.
- Duplicate values all land in one group and are all pairwise nice.
- The unmodded pair count is at most about `5 * 10^9`, which fits in 64-bit arithmetic before the modulo.
