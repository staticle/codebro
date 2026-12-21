Count the permutations of up to 14 distinct integers in which every adjacent pair divides one way (`a % b == 0` or `b % a == 0`), modulo $10^9 + 7$. There are $14!$ permutations, about 87 billion, so brute force is hopeless. The trap is trying to grow permutations from the front with a full ordering in the state; instead, only the set of used elements and the last element matter, which is a bitmask DP.

## Approach

Let `f[mask][j]` be the number of special orderings of exactly the elements in `mask` that end with element `j`. A one-element mask has one ordering. For larger masks, remove `j` from `mask` and append `j` to any ordering of the remainder whose last element `k` is compatible with `j`, summing those counts. The masks are processed in increasing order, so every submask is ready when needed. The answer is the sum over `j` of `f[full][j]`.

```text
specialPerm(nums):
    n = len(nums)
    MOD = 10^9 + 7
    f = (1 << n) x n zeros
    for mask in 1..(1 << n)-1:
        for j in 0..n-1 where mask has bit j:
            rest = mask ^ (1 << j)
            if rest == 0:
                f[mask][j] = 1
            else:
                for k in 0..n-1 where rest has bit k:
                    if nums[j] % nums[k] == 0 or nums[k] % nums[j] == 0:
                        f[mask][j] = (f[mask][j] + f[rest][k]) % MOD
    return sum(f[(1 << n)-1][j] for j in 0..n-1) % MOD
```

By induction on the number of bits, `f[mask][j]` counts exactly the special permutations of `mask` ending at `j`. The base case is a single element. For a larger mask, every such permutation has a unique predecessor `k` after removing `j`, and it is counted once in `f[rest][k]`; appending `j` is allowed exactly when `j` and `k` are compatible. Conversely every counted predecessor yields a valid permutation, so no invalid ordering is counted. Summing over the last element covers each permutation once.

## Complexity

- **Time:** $O(2^n \cdot n^2)$ - $2^n$ masks, `n` last elements, `n` predecessors.
- **Space:** $O(2^n \cdot n)$ for the table.

## Edge cases

- `n = 2`: two permutations if the pair is compatible, otherwise zero.
- `1` divides everything, so a permutation containing `1` never breaks compatibility at `1`.
- No compatible pairs at all: the answer is 0.
- Every pair compatible: the answer is $n!$ modulo the modulus.
- Values up to $10^9$: only the modulo operation is applied, so no overflow from the values themselves.
