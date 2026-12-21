Three integer arrays, each up to 100 long; count index triplets `(i, j, k)` whose XOR `a[i] ^ b[j] ^ c[k]` has an even number of set bits. A triple loop over all `10^6` combinations is borderline but avoidable, and recomputing the XOR's popcount per triplet wastes the structure completely. Duplicates are distinct triplets too - they are different indices.

## The key observation

Parity of popcount is linear under XOR: `popcount(x ^ y) % 2 == (popcount(x) + popcount(y)) % 2`, because XOR cancels equal bits in pairs and only the parity of the total survives. Hence the XOR of three numbers has even popcount exactly when the three popcount parities sum to an even number. Only two classes per array matter.

## Approach

- For each array count how many elements have even popcount parity and how many have odd (`x.bit_count() & 1`).
- Try all `2 x 2 x 2` parity combinations; when `(i + j + k) % 2 == 0`, add `cntA[i] * cntB[j] * cntC[k]`.
- Return the total.

```text
cntA = [0, 0]; cntB = [0, 0]; cntC = [0, 0]
for x in a: cntA[popcount(x) & 1] += 1
for x in b: cntB[popcount(x) & 1] += 1
for x in c: cntC[popcount(x) & 1] += 1
ans = 0
for i in 0 .. 1:
    for j in 0 .. 1:
        for k in 0 .. 1:
            if (i + j + k) % 2 == 0:
                ans += cntA[i] * cntB[j] * cntC[k]
return ans
```

A triplet's XOR has even popcount iff its parity classes satisfy the condition, by the linearity above, so the filter keeps exactly the qualifying classes. For a fixed class triple there are `cntA[i] * cntB[j] * cntC[k]` index triplets (independent choices), and each triplet belongs to exactly one class triple, so summing counts every qualifying triplet once.

## Complexity

- **Time:** `O(|a| + |b| + |c|)` to count, then a constant `8` combinations.
- **Space:** `O(1)` - six counters.

## Edge cases

- `0` has popcount `0` (even).
- `[1], [2], [3]`: parities odd, odd, even sum to even, answer `1`.
- All elements even-parity in every array: the answer is `|a| * |b| * |c|`.
- Single-element arrays need no special handling.
- Arrays may share values; indices make triplets distinct, and the product formula counts them all.
