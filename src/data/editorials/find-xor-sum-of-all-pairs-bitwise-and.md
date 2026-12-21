Given two non-negative arrays, form every pairwise bitwise AND and XOR the whole multiset together. There are $|arr1| \cdot |arr2|$ pairs, up to $10^{10}$, so the naive trap - enumerating the pairs - is far too slow even though each AND is cheap.

The constraint that matters is that both XOR and AND work bit by bit. A bit of the answer depends only on one bit of each array, so the huge pair list collapses to a parity count per bit.

## The key observation

Fix a bit $b$. Let $p$ be the number of elements of `arr1` with bit $b$ set and $q$ the same for `arr2`. Exactly $p \cdot q$ pairs have both bits set, and every other pair contributes 0 at bit $b$. The XOR of all pairs therefore has bit $b$ set iff $p \cdot q$ is odd, i.e. iff both $p$ and $q$ are odd. But $p$ is odd exactly when bit $b$ of the XOR of `arr1` is set, and likewise for $q$. Hence the answer is simply `xor(arr1) & xor(arr2)`.

## Approach

Compute the XOR of each array in one pass, then AND the two results. No pair is ever materialized.

```text
a = 0
for x in arr1: a ^= x
b = 0
for y in arr2: b ^= y
return a & b
```

Equivalently, XOR and AND distribute: for a fixed $x$, $\bigoplus_y (x \wedge y) = x \wedge \bigoplus_y y$, because AND distributes over XOR bit by bit. Then $\bigoplus_x (x \wedge B) = (\bigoplus_x x) \wedge B$ with $B = \bigoplus_y y$. So the full pair XOR equals `A & B`, where `A` and `B` are the array XORs. The parity argument gives the same result one bit at a time, and both derivations are exact, not approximations.

## Complexity

- **Time:** $O(|arr1| + |arr2|)$ - one pass over each array.
- **Space:** $O(1)$ - two accumulators.

## Edge cases

- Single-element arrays: the result is just `arr1[0] & arr2[0]`.
- A zero in one array: that element's row contributes no set bits.
- Even counts of a bit cancel in the XOR, which is exactly the parity argument.
- Duplicate values cancel in pairs in the XOR.
- Values fit in 30 bits ($< 2^{30}$), so ordinary integer types suffice.
