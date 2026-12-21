Count the non-empty subsequences of `nums` whose sum is odd, modulo 1e9+7. Length reaches 1e5 and values 1e9, which kills the two obvious approaches: enumerating subsequences is exponential, and a knapsack over sums is pseudo-polynomial in the values. The only property that decides whether a sum is odd is the parity of how many odd elements it contains, so the state space collapses to two counters.

## The key observation

Appending an element `x` to a subsequence flips its parity exactly when `x` is odd. So if we know how many subsequences of the processed prefix are even and how many are odd, an even `x` copies both counts (plus a new singleton, which is even), while an odd `x` swaps them (plus a new singleton, which is odd). Values never matter beyond `x % 2`.

## Approach

Keep `f[0]` and `f[1]`, the numbers of non-empty subsequences with even and odd sums. For an odd `x`: every old subsequence can be kept or extended with `x`, and extending swaps parity, so the new even count is `f[0] + f[1]` (odd ones extended become even) and the new odd count is `f[0] + f[1] + 1` (even ones extended become odd, and `{x}` itself is odd). For an even `x`, parities are unchanged: `g[0] = 2 f[0] + 1` (both copies plus the singleton) and `g[1] = 2 f[1]`. Reduce modulo 1e9+7 at each step and return `f[1]`.

```text
MOD = 10^9 + 7
f = [0, 0]
for x in nums:
    if x % 2 == 1:
        f = [(f[0] + f[1]) % MOD, (f[0] + f[1] + 1) % MOD]
    else:
        f = [(2 * f[0] + 1) % MOD, (2 * f[1]) % MOD]
return f[1]
```

Invariant: after processing a prefix, `f[0]` and `f[1]` are exactly the numbers of non-empty subsequences with even and odd sum. The transition partitions the subsequences of the new prefix by whether they use `x`: those that do not are counted by `f`, those that do correspond bijectively to an old subsequence with `x` appended (parity flipped iff `x` is odd), and `{x}` is the one extra subsequence not obtained by appending to a non-empty old one. The two cases above are exactly this partition, so by induction the invariant holds and `f[1]` is the count of odd-sum subsequences.

## Complexity

- **Time:** `O(n)` - one constant-time transition per element.
- **Space:** `O(1)` - two counters.

## Edge cases

- All elements even: the answer is 0.
- All elements odd: exactly half of the `2^n` subsequences have an odd count of odds, so `2^(n-1)` mod p.
- A single element: 1 if it is odd, 0 otherwise.
- Duplicates and huge values: only their parity is read.
- The empty subsequence has sum 0 and is excluded by the non-empty convention.
