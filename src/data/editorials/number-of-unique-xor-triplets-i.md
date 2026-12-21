You are given a permutation of `1..n` and must count the distinct values of `nums[i] XOR nums[j] XOR nums[k]` over all index triples with `i <= j <= k`. With `n` up to 10^5, enumerating triples - or even all pairs and then every element - is the trap. The permutation structure collapses the answer to a closed form, and because indices may repeat, any multiset of three values is usable, so the order of the permutation is irrelevant.

## The key observation

Every element is at most `n < 2^b` where `b = n.bit_length()`, so every triplet XOR is below `2^b` too: the answer can never exceed `1 << b`. For `n >= 3` the reverse inclusion also holds. The array contains the full block `1..h` with `h = 2^(b-1)`, and pairwise XORs of that block cover `[0, 2h)`: by induction the sub-block `1..h/2` covers `[0, h)`, `0` comes from `a XOR a`, and `h XOR a` for `a < h` covers `[h, 2h)`. XOR-ing that whole range with any element of the array is a bijection of `[0, 2h)`, so every value `0..2^b - 1` is a triplet XOR. For `n <= 2` the argument fails because the array is too small: `[1]` yields only `1`, and `[1,2]` yields only `1` and `2` - there is no zero element, so `0` is unreachable.

## Approach

- Let `n = len(nums)`.
- If `n <= 2`, return `n`: the distinct triplet values are exactly `{1}` or `{1, 2}`.
- Otherwise return `1 << n.bit_length()`, the size of `[0, 2^b)`.

```text
n = len(nums)
if n <= 2:
    return n
return 1 << n.bit_length()
```

The upper bound needs no case analysis: XOR of values sharing the same bit limit cannot set a higher bit. The lower bound is the coverage argument above - the power-of-two block inside the permutation generates every pairwise XOR below `2^b`, and XOR-ing with one fixed element only permutes that set. For the two tiny cases the whole value set is small enough to enumerate by hand: `1 XOR 1 XOR 1 = 1`, `2 XOR 2 XOR 2 = 2`, and mixed triples stay inside `{1, 2}`.

## Complexity

- **Time:** `O(1)` - one length measurement and one bit-length computation.
- **Space:** `O(1)` - no auxiliary structures.

## Edge cases

- `n = 1`: only `1 XOR 1 XOR 1 = 1`, answer `1`.
- `n = 2`: answer `2`; `0` is impossible because no element is zero.
- `n = 3`: answer `4`; `1 XOR 2 XOR 3 = 0` fills the only missing value.
- `n` a power of two (`4, 8, 16, ...`): `bit_length` jumps by one there, so the answer doubles at each power of two.
- `n = 10^5`: answer `2^17 = 131072`, far smaller than the number of triples.
- Any permutation of the same `n` gives the same answer - only the value set matters, never the order.
