A non-empty subsequence is good when its length is strictly less than `n` and its elements' GCD is exactly `p`; after each point update, report whether a good subsequence exists, and count the queries where it does. With `n`, `q`, and values up to `5 * 10^4`, the trap is enumerating subsets after every update - exponential - and exact GCD `p` is not mere divisibility by `p`.

## The key observation

A subsequence with GCD exactly `p` is drawn entirely from elements divisible by `p` (a set's GCD is divisible by `p` only if every element is). Let `cnt` be the number of multiples of `p` and `g` their GCD, storing `0` for the others (GCD identity). Every subsequence GCD is a multiple of `g`, so `g != p` rules everything out. If `g == p` and `cnt < n`, the full set of multiples is itself a valid subsequence. The only hard case is `cnt == n`: some element must be dropped, and dropping `x` preserves GCD `p` exactly when `x` is not the unique minimizer of some prime's exponent - "critical". Each critical element needs a distinct witness prime and must be divisible by the witness primes of the others; seven distinct primes multiply past `5 * 10^4` (`510510`), so at most a handful are critical. For `n > 6` a non-critical element always exists to drop; `n <= 6` brute-forces each removal with two range-GCD queries.

## Approach

A segment tree stores each position's value - the element if divisible by `p`, else `0` - so its root holds the GCD of the current multiples of `p`, and a counter tracks `cnt`. Each query rewrites one position, then applies the decision rule: root GCD `!= p` means no; `cnt < n` or `n > 6` means yes; otherwise try removing each position `i` and test whether the GCD of the prefix and suffix around it equals `p`.

```text
tree: segment tree over 1..n, leaf i = nums[i] if nums[i] % p == 0 else 0
cnt = number of elements divisible by p
ans = 0
for (idx, val) in queries:
    if nums[idx] % p == 0: tree.set(idx, 0); cnt -= 1
    if val % p == 0: tree.set(idx, val); cnt += 1
    nums[idx] = val
    if tree.root != p: continue
    if cnt < n or n > 6:
        ans += 1
        continue
    for i in 1..n:
        if gcd(tree.query(1, i-1), tree.query(i+1, n)) == p:
            ans += 1
            break
return ans
```

Correctness: every segment-tree node stores the GCD of its range, maintained by `gcd(left, right)` on push-up. The case analysis is exhaustive: `g != p` excludes every subsequence, whose GCDs are multiples of `g`; `cnt < n` exhibits one of length `cnt` with GCD exactly `p`; `n > 6` with `cnt == n` guarantees a non-critical drop; small `n` is checked directly by removal.

## Complexity

- **Time:** `O((n + q) log n)` - one build plus a point update and root check per query; the brute-force branch runs at most 6 range queries when `n <= 6`.
- **Space:** `O(n)` for the tree.

## Edge cases

- No element divisible by `p`: the root GCD stays `0`, so every query answers no.
- `cnt == n` with `n <= 6`: `[6, 10, 15]` with `p = 1` has full-set GCD 1, but no shorter subsequence has GCD 1.
- An update turning a multiple into a non-multiple (or vice versa) must adjust `cnt` and the leaf.
- `p` appearing as a value guarantees divisibility but not exactness - other elements may force a larger GCD.
