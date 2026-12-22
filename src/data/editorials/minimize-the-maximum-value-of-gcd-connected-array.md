You are given `n`, `index` and `value`, and need a strictly increasing array of `n` positive integers with `nums[index] = value` where every adjacent pair shares a common factor greater than 1. Among all such arrays, minimize the last element; return -1 when none exists. Since `n` can reach $10^9$, the array can never be built explicitly - only the neighborhood of `value` matters. The naive trap is a DP or greedy over positions; the structure collapses to two short arithmetic chains.

## The key observation

`value = 1` is hopeless: no integer greater than 1 shares a factor with 1, and nothing positive is smaller.

Let `p` be the smallest prime factor of `value` (`p = value` when it is prime). Every neighbor of `value` must share some prime factor `q`, so the smallest possible neighbor above is `value + p` and the largest possible neighbor below is `value - p`.

Going right, `value + p` is even (either `p = 2` and `value` is even, or both are odd), and from an even number the smallest larger number sharing a factor is `+2`, because consecutive integers are coprime. So the right tail is forced: `value + p`, then `value + p + 2`, and so on. Going left the same argument runs downward by 2; the smallest element of that greedy chain is `value - p - 2*(index - 1)`, and it must stay positive.

## Approach

Factor `value` by trial division up to `sqrt(value)` to get `p`. Reject when the left greedy chain would reach 0 or below. If `index` is the last position the answer is `value`; otherwise it is the forced greedy tail end `value + p + 2*(n - 2 - index)`.

```text
if value == 1: return -1
p = value
for x in 2 .. floor(sqrt(value)):
    if value % x == 0: p = x; break
if value - p - 2*(index - 1) <= 0: return -1
if index == n - 1: return value
return value + p + 2*(n - 2 - index)
```

The greedy chain is optimal: any valid successor of `value` is `value + q >= value + p` for some prime factor `q`, and every later element is at least 2 larger than its predecessor, since `y + 1` is coprime to `y`. So no valid array can end below the greedy one, and the greedy one is itself valid. The left chain is the mirror image, and it maximizes the smallest element, so if it is not positive no valid left side exists.

## Complexity

- **Time:** `O(sqrt(value))` for trial division, independent of `n`.
- **Space:** `O(1)`.

## Edge cases

- `value = 1`: always `-1`.
- `index = 0`: no left side; the feasibility condition is trivially satisfied.
- `index = n - 1`: the answer is `value`, provided the left side fits.
- `value` prime: `p = value`, so the next element is `2*value`.
- `n = 2`, `index = 1`, `value = 3`: the left chain reaches 0, so `-1`.
