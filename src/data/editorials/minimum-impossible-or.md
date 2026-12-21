An integer is expressible from `nums` if it is the bitwise OR of some subsequence. Return the smallest positive integer that is not expressible. With up to 10^5 elements, enumerating ORs over all subsets is out - there can be 2^n of them - but the answer has a very rigid form.

## The key observation

The answer is the smallest power of two missing from `nums`. If `2^i` is present for every `i < k`, then every `x < 2^k` is expressible: it is the OR of the powers of two for its set bits, and those elements all exist (indices can be taken in increasing order). If `2^k` itself is missing, no OR can equal `2^k`: an OR equals `2^k` only if every chosen number is a submask of `2^k`, i.e. each is `0` or `2^k`, and every element of `nums` is at least 1 while `2^k` is absent.

## Approach

- Put `nums` into a hash set.
- For `i = 0, 1, 2, ...`, return `2^i` as soon as `2^i` is not in the set.

```text
s = set(nums)
for i = 0, 1, 2, ...:
    if 2^i not in s:
        return 2^i
```

Invariant: before step `i`, every power `2^0 .. 2^(i-1)` is present, hence every integer below `2^i` is expressible, and the first missing power is the answer. Termination is immediate: `nums[i] <= 10^9 < 2^30`, so among the 31 powers up to `2^30` at least one is missing.

## Complexity

- **Time:** `O(n)` expected to build the set, `O(1)` for the at most 31 checks.
- **Space:** `O(n)` for the set.

## Edge cases

- `1` missing: answer `1`, regardless of everything else.
- `nums = [1, 2, 4, 8]`: answer `16`.
- Duplicates do not change the set.
- Large numbers with many bits do not help: an OR equal to a power of two cannot gain extra bits.
- `2^k` is only expressible using the element `2^k` itself, which is why presence in `nums` is the whole test.
