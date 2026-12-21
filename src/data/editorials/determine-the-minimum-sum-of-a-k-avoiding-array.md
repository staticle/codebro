Pick `n` distinct positive integers so that no two sum to `k`, and minimize the total. Both `n` and `k` are at most 50, so the search space is small, but the right answer is a greedy simulation. The naive traps are taking `1..n` blindly (it may contain a complement pair such as `1` and `k-1`) and deciding that every value below `k` must be skipped.

## Approach

Scan the positive integers from 1 upward, always taking the smallest one that is still allowed. When `i` is taken, its complement `k - i` can never be taken later, so it is marked forbidden. A taken value can never be forbidden itself, because each complement pair contributes at most one element - except when `i == k / 2`, where the complement is `i` itself; marking it is harmless because `i` has already been consumed and the scan moves on.

```text
total = 0
i = 1
forbidden = {}
repeat n times:
    while i in forbidden: i += 1
    forbidden.add(k - i)   # harmless when k - i <= 0 or equals i
    total += i
    i += 1
return total
```

Consider the pairs `{i, k - i}` for `i < k / 2`, the optional self-paired `k / 2` when `k` is even, and the values `>= k`, which pair with nothing positive outside the pairs already covered. A k-avoiding array contains at most one element of each pair. If a valid array uses the larger member `k - i`, replacing it with `i` keeps it valid - the only new conflict would be with `k - i`, which was just removed - and strictly lowers the sum. Repeatedly applying this leaves only smaller members `1, 2, ..., floor(k/2)` and values `>= k`; to reach size `n` with minimum sum, fill with the smallest such values. The greedy produces exactly `1, 2, ..., floor(k/2)` followed by `k, k + 1, ...`: for `i < k/2` it forbids the larger partner, after `floor(k/2)` every partner of the taken values is forbidden, and from `k` upward nothing is forbidden anymore. Hence the greedy sum is the minimum.

## Complexity

- **Time:** `O(n + k)` - `i` advances at most to `k + n` and each value is checked once.
- **Space:** `O(k)` for the forbidden set (the Java reference uses a boolean array of size `n + k + 1`).

## Edge cases

- `k = 1`: no positive complement exists (`1 + 0`), so everything is allowed and the answer is `n(n+1)/2`.
- `k = 2`: `1`'s complement is `1`, but two distinct elements cannot both be 1, so again `1, 2, ..., n`.
- `n = 1`: the answer is 1 for any `k`.
- `k` even: `k / 2` is taken once and forbids itself harmlessly.
- `k - i <= 0`: the mark is meaningless but harmless; the Java reference guards it with `k >= i`.
- `n > floor(k/2)`: the scan skips the forbidden upper half and continues at `k`.
- The sum is small (about `n * (k + n)`), so 32-bit integers suffice.
