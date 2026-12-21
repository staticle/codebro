Given `nums1` and `nums2`, form every pairing `nums1[i] ^ nums2[j]` and XOR all of them together. Both arrays can have $10^5$ elements, so the $10^{10}$ pairings cannot be materialized. What saves the day is that XOR is its own inverse: equal terms annihilate in pairs, so only the parity of each value's multiplicity matters.

## The key observation

Fix `nums1[i] = a`. It appears in exactly `len(nums2)` pairings, once with each element of `nums2`. If `len(nums2)` is even, those copies of `a` XOR to zero; if it is odd, one copy of `a` survives. The same holds for every `nums2[j]` with `len(nums1)` in place of `len(nums2)`. The whole double sum collapses to at most two array XORs.

## Approach

XOR together all of `nums1` only when `len(nums2)` is odd, XOR all of `nums2` only when `len(nums1)` is odd, and XOR the two partial results.

```text
ans = 0
if len(nums2) is odd:
    ans = XOR of all values in nums1
if len(nums1) is odd:
    ans = ans XOR (XOR of all values in nums2)
return ans
```

Expanding the total, $\bigoplus_{i,j} (nums1[i] \oplus nums2[j])$ equals the XOR of all `nums1` values repeated $m$ times, XORed with all `nums2` values repeated $n$ times, by associativity and commutativity. Since $x \oplus x = 0$ and $x \oplus 0 = x$, a term repeated an even number of times vanishes and one repeated an odd number of times survives once. The code applies exactly that reduction.

## Complexity

- **Time:** $O(n + m)$ - one pass over each array, and often only one.
- **Space:** $O(1)$ - a single accumulator.

## Edge cases

- Both lengths even: answer 0, e.g. `[1,2]` and `[3,4]`.
- One array of length 1: `[7]` with `[1,2]` gives `6 ^ 5 = 3`; only the other array's XOR matters.
- Both length 1: the single pairing `nums1[0] ^ nums2[0]`.
- Repeated values inside an array: they cancel inside its XOR exactly as the expansion says.
- Zeros: harmless, since `x ^ 0 = x`.
- Values up to $10^9$: plain 32-bit XOR is enough.
