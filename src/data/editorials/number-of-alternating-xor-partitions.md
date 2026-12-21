Count the partitions of `nums` into contiguous blocks whose XORs alternate `target1`, `target2`, `target1`, ... modulo 10^9 + 7. With `n` up to 10^5, a DP over cut positions is quadratic; the answer must fall out of a single sweep.

## The key observation

The XOR of block `nums[l..r]` equals `pre[r + 1] ^ pre[l]` for prefix XORs `pre`, since XOR is self-inverse. A valid partition is a chain of cut positions whose prefix-XOR differences alternate between the two targets, so a sweep only needs to remember, per prefix-XOR value, how many partitions end there still owing a `target1` block versus a `target2` block.

## Approach

Maintain two dictionaries keyed by prefix XOR: `need1[p]` counts partitions of the prefix with XOR `p` whose next block must XOR to `target1`, seeded with `need1[0] = 1` for the empty prefix; `need2[p]` counts those owing `target2`. Sweep left to right, keeping `pre` the running prefix XOR.

```text
need1 = {}; need1[0] = 1   # next block must XOR to target1
need2 = {}                 # next block must XOR to target2
pre = 0; ans = 0
for x in nums:
    pre ^= x
    a = need1.get(pre ^ target1, 0)   # last block ends here, XOR = target1
    b = need2.get(pre ^ target2, 0)   # last block ends here, XOR = target2
    ans = (a + b) % MOD
    need2[pre] = (need2.get(pre, 0) + a) % MOD
    need1[pre] = (need1.get(pre, 0) + b) % MOD
return ans
```

A partition ending at the current index whose last block XORs to `target1` corresponds exactly to a state owing `target1` whose prefix XOR was `pre ^ target1`, hence `a = need1[pre ^ target1]`; symmetrically `b = need2[pre ^ target2]`. The updates flip the owed target, since after a `target1` block the next block owes `target2` and vice versa. Every valid partition is counted exactly once, at the index where its last block ends, and since every partition covers the whole array that index is `n - 1` - so the final value of `ans` is the total count, and the intermediate assignments are harmless. No partition is double-counted: the two dictionaries track disjoint block parities.

## Complexity

- **Time:** `O(n)` expected - constant hash-map work per element.
- **Space:** `O(n)` for the two dictionaries.

## Edge cases

- A single block is valid when the total XOR equals `target1`.
- Zeros in `nums` create many equivalent cut points; the dictionaries count each split separately.
- `target1 != target2` keeps the two parity tables genuinely distinct.
- Prefix-XOR collisions: values merge only when both the prefix XOR and the owed target match, which is exactly when states are interchangeable.
- All counts are reduced modulo 10^9 + 7 at every update.
- `nums` of length 1: the answer is 1 only when that element equals `target1`.
