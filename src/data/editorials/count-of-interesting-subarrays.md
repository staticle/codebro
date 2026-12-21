The condition is about `cnt mod modulo`, where `cnt` counts positions whose value is congruent to `k`. That is a congruence on a prefix count, not a property of the values themselves, which points at prefix sums and remainders. Enumerating all subarrays is `O(n^2)` with `n` up to `10^5` - too slow; a hash map of prefix remainders reduces it to a single pass.

## The key observation

Replace each element by `a[i] = 1` when `nums[i] % modulo == k`, else `0`. Then `cnt` for `[l, r]` is `P[r+1] - P[l]`, and the condition becomes `(P[r+1] - P[l]) % modulo == k`, i.e. `P[l] % modulo == (P[r+1] - k) % modulo`. For each right endpoint, count earlier prefixes with that remainder.

## Approach

Keep a map from remainder to how many prefixes produced it, seeded with `{0: 1}` for the empty prefix. Scan the array accumulating `s`, the number of marked elements so far. For each element, add `cnt[(s - k) % modulo]` to the answer - those are the subarrays ending here - then record `s % modulo`.

```text
arr[i] = 1 if nums[i] % modulo == k else 0
cnt = {0: 1}
ans = 0, s = 0
for x in arr:
    s += x
    ans += cnt[(s - k) % modulo]
    cnt[s % modulo] += 1
return ans
```

At the start of iteration `r` the map holds the frequencies of `P[l] % modulo` for every `l <= r`, and `s = P[r+1]`. Adding the bucket `(s - k) mod modulo` counts exactly the `l` with `(P[r+1] - P[l]) % modulo == k`, which is exactly the interesting subarrays ending at `r`. Every subarray has a unique right endpoint, so summing counts each interesting subarray once.

## Complexity

- **Time:** `O(n)` expected with a hash map.
- **Space:** `O(min(n, modulo))` - one bucket per distinct remainder.

## Edge cases

- `k = 0`: subarrays with a multiple of `modulo` marked elements count, including those with none - the empty-prefix bucket makes `[0..r]` work.
- `modulo` larger than `n`: remainders are just the prefix counts themselves, so the buckets stay small.
- No element marked: `cnt` is 0 for every subarray, so every subarray is interesting when `k = 0` and none is otherwise.
- Negative remainders: `s - k` can be negative in C++/Java, so add `modulo` before taking `%`; Python's `%` already returns a non-negative result.
- The answer can be quadratic (about `n(n+1)/2`), so it needs 64 bits.
