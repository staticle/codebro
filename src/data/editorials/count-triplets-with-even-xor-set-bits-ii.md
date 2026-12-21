Count triples `(a[i], b[j], c[k])` whose XOR has an even number of set bits. Each array has up to $10^5$ elements, so there are $10^{15}$ triples - iterating over them is the naive trap, and even computing the XOR popcount per triple would be far too slow. The saving fact is that the condition depends only on one bit of information per number.

## The key observation

The parity of `popcount(x)` is just the XOR of all bits of `x`. XORing numbers XORs their bits, so the parity of `popcount(x ^ y ^ z)` is the parity of `popcount(x)` plus the parity of `popcount(y)` plus the parity of `popcount(z)`, modulo 2. Only whether each value has an even or odd popcount matters.

## Approach

- Count, per array, how many values have even and how many have odd popcount: `ca`, `cb`, `cc`, each of size 2.
- Enumerate the eight parity combinations; when `i + j + k` is even, add `ca[i] * cb[j] * cc[k]` to the answer.
- Return the sum as a 64-bit integer.

```text
for x in a: ca[popcount(x) & 1] += 1
for x in b: cb[popcount(x) & 1] += 1
for x in c: cc[popcount(x) & 1] += 1
ans = 0
for i in {0, 1}:
    for j in {0, 1}:
        for k in {0, 1}:
            if (i + j + k) % 2 == 0:
                ans += ca[i] * cb[j] * cc[k]
return ans
```

Each triple belongs to exactly one parity class `(i, j, k)`, namely the parities of its three values, and there are `ca[i] * cb[j] * cc[k]` triples in that class. The XOR of the triple has even popcount exactly when the class sum is even, by the parity identity above. The eight classes partition all triples, so summing the admissible ones counts every valid triple once and no invalid triple.

## Complexity

- **Time:** `O(|a| + |b| + |c|)` - one popcount per value, then eight products.
- **Space:** `O(1)` - six counters.

## Edge cases

- All popcounts even: every triple qualifies, the answer is the product of the three sizes.
- `0` has popcount 0, so it is even.
- Values up to $10^9$ fit in 32 bits; the popcount is at most 30.
- The answer can reach $10^{15}$, so a 64-bit type is required in Java, C++ and C.
- One element per array: answer 1 or 0, e.g. `a=[1], b=[2], c=[3]` has parities odd, odd, even, sum even, answer 1.
