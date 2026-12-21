We may permute the digits of `n`, provided the leading digit is not zero, and ask whether some permutation is a power of two. Enumerating permutations is the naive trap: up to `10!` arrangements, most of them obviously irrelevant. What a permutation preserves is exactly the multiset of digits, so the real question is whether any power of two has the same digit counts as `n`. There are only 31 powers of two up to `2^30`, and every possible reordered value of a valid `n` is at most `10^9`, so the search is tiny.

## Approach

Define a signature `f(x)`: a vector of ten counts, one per digit, obtained by peeling digits with `x % 10` and `x // 10`. Two numbers are digit permutations of each other exactly when their signatures are equal.

Compute the target signature of `n`, then iterate the powers of two starting at 1 and doubling while `p <= 10^9`, comparing signatures. Return true on the first match, false if the loop ends.

The leading-zero rule needs no extra work: if a signature matches the power `p`, then `p`'s own decimal representation is a permutation of `n`'s digits with a nonzero leading digit, so a legal arrangement exists.

```text
signature(x):
    cnt = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    while x > 0:
        cnt[x % 10] += 1
        x //= 10
    return cnt

target = signature(n)
p = 1
while p <= 10^9:
    if signature(p) == target: return true
    p *= 2
return false
```

The signature is invariant under permutation, and equal signatures mean the two numbers contain the same digits with the same multiplicities, so one can be rearranged into the other. Thus a match is exactly the desired condition. The loop is exhaustive for the constraint: `n <= 10^9` has at most ten digits, and any 9-digit reordered value is below `10^9`; the only ten-digit `n` is `10^9`, whose reordering is itself `10^9`. So no reordered value exceeds `10^9`, and every power that could possibly match is checked.

## Complexity

- **Time:** `O(30 * digits)` = `O(log^2 n)` - at most 31 powers, each signature costing at most ten digit steps.
- **Space:** `O(1)` - two fixed ten-slot counters.

## Edge cases

- `n = 1`: matches `2^0 = 1`, returns true.
- `n = 10`: its signature has a 1 and a 0; no power matches, returns false.
- Repeated digits work naturally because counts, not sets, are compared.
- Zeros in `n` are fine: the matching power supplies a valid nonzero leading digit.
- `n = 10^9`: returns false.
- Powers above `10^9` are irrelevant, as argued above.
