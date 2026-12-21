The xor-beauty of `nums` is the XOR of `((nums[i] | nums[j]) & nums[k])` over every ordered triple of indices, of which there are $n^3$. With $n$ up to $10^5$ that is $10^{15}$ terms - enumerate nothing. The reference is a single line: `reduce(xor, nums)`. The work is proving that the whole triple sum collapses to the XOR of the array.

## The key observation

XOR is bitwise, so handle each bit independently and ask only whether it appears an odd number of times among the $n^3$ effective values.

Fix a bit and let $S$ be the set of indices whose number has that bit, with $s = |S|$. The bit of `(a | b) & c` is 1 exactly when `c` has the bit and at least one of `a`, `b` does - that is, $c \in S$ and not both $a$ and $b$ lie outside $S$.

## Approach

Count those triples:

- $c$ can be any of the $s$ indices in $S$.
- The pair $(a, b)$ ranges over $n^2$ pairs; the bad ones are $(n-s)^2$ pairs drawn entirely from outside $S$.

So the bit is set in $s \cdot (n^2 - (n-s)^2) = s^2(2n - s)$ effective values. Parity is what matters: if $s$ is even the product is even; if $s$ is odd then $s^2$ and $2n - s$ are both odd, so the product is odd. The bit survives XORing exactly when $s$ is odd - precisely when it survives XORing all elements of `nums`.

```text
result = 0
for x in nums:
    result = result xor x
return result
```

Each bit of the answer is the parity of its occurrence count across all triples. That parity equals `s mod 2`, which is the same bit of `nums[0] ^ nums[1] ^ ... ^ nums[n-1]`. Since this holds for every bit, the two values are equal. Note that the ordering of the triple does not matter for this argument, only the count - which is why the "all possible triplets" phrasing hides a one-liner.

## Complexity

- **Time:** $O(n)$ - one XOR per element.
- **Space:** $O(1)$ - a single accumulator.

## Edge cases

- `n = 1`: the only triple is `(0,0,0)`, effective value `nums[0]`, matching the XOR.
- Values up to $10^9$ fit in 32 bits, but the triple count does not - another reason to reason bitwise instead of enumerating.
- Duplicate values cancel in pairs in the XOR, as they do in the triple parity count.
- Odd `s` for a bit means it is set an odd number of times; even `s` always cancels, no matter how large.
