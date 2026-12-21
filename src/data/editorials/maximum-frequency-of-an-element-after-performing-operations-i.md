You may perform at most `numOperations` operations, each on a distinct index, adding any value in `[-k, k]`. Return the best possible frequency of a single value afterwards. With `n` up to `10^5`, trying every target and every subset is out; the trap is to sort and slide a window without accounting for `numOperations` - a window tells you who *can* reach a value, not how many can actually be changed.

## The key observation

Fix a target `x`. Element `y` can become `x` in one operation exactly when `|y - x| <= k`. So the number of elements that can possibly stand at `x` is the number of intervals `[y-k, y+k]` covering `x`. Of those, `cnt[x]` are already `x`, and at most `numOperations` further indices may be changed, so the best frequency at `x` is

`min(covered(x), cnt[x] + numOperations)`.

Both bounds are achievable simultaneously, which makes this exact.

## Approach

Sweep line over events. For each `y` in `nums`:

- `cnt[y] += 1` (a hash map),
- `delta[y-k] += 1` and `delta[y+k+1] -= 1` (interval start and end),
- touch `delta[y]` with `+= 0` so every existing value is itself a candidate key.

Sort the event keys, accumulate `covered`, and at each key `x` keep the maximum of `min(covered, cnt[x] + numOperations)`.

```text
cnt = {}, delta = {}
for y in nums:
    cnt[y] += 1
    delta[y] += 0
    delta[y-k] += 1
    delta[y+k+1] -= 1

ans = 0
covered = 0
for x in sorted(delta.keys()):
    covered += delta[x]
    ans = max(ans, min(covered, cnt[x] + numOperations))
return ans
```

The invariant: right after processing key `x`, `covered` equals the number of elements whose `[y-k, y+k]` interval contains `x`, because every interval contributes `+1` at or before `x` and `-1` only after `x + k`. Optimising over event keys is enough: between consecutive keys `covered` is constant and `cnt` is zero, so the candidate there is `min(covered, numOperations)`, which is no better than at the key just to its left where `cnt >= 0` against the same `covered`. Hence the maximum found is global.

## Complexity

- **Time:** `O(n log n)` for sorting the `O(n)` event keys - an array sweep would be `O(n + V)` here since values are small, but the map generalises.
- **Space:** `O(n)` for the two maps.

## Edge cases

- `k = 0`: nothing moves, the answer is the maximum multiplicity.
- `numOperations = 0`: existing frequencies only.
- `numOperations = n`: everything within a `2k` span can be gathered.
- All values equal: the answer is `n`.
- Duplicate values: each contributes its own interval and count.
- `n = 1`: the answer is 1.
