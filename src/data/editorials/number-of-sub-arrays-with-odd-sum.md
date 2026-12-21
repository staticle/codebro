Count contiguous subarrays of `arr` whose sum is odd, modulo `10^9 + 7`. With up to `10^5` elements there are about `5 * 10^9` subarrays, so the naive trap - enumerating every subarray and summing it - is hopeless. Only the parity of a sum matters, and parity composes beautifully with prefix sums: the sum of `arr[i..j]` is odd exactly when the prefix parities before and after the subarray differ.

## The key observation

Let `P[t]` be the parity of `arr[0] + ... + arr[t-1]`, with `P[0] = 0`. Then `sum(i..j) mod 2 = P[i] xor P[j+1]`. So an odd-sum subarray is exactly a pair of prefix positions with opposite parities, the earlier one being the left endpoint. Counting such pairs in one scan avoids ever forming a sum: keep how many prefixes of each parity have been seen, and for each new prefix add the count of the opposite parity.

## Approach

1. `cnt = [1, 0]`: one empty prefix with parity `0`, and no odd prefix yet.
2. Walk the array keeping the running parity `s`, initially `0`.
3. For each `x`, update `s = (s + x) % 2` - adding `x` flips the parity iff `x` is odd.
4. Before recording the new prefix, add `cnt[s ^ 1]` to the answer: every earlier prefix of the opposite parity closes an odd-sum subarray ending here.
5. Increment `cnt[s]` and reduce the answer modulo `10^9 + 7`.

```text
cnt = [1, 0]
ans = 0
s = 0
for x in arr:
    s = (s + x) mod 2
    ans = (ans + cnt[1 - s]) mod (10^9 + 7)
    cnt[s] += 1
return ans
```

The scan is correct by an invariant: just before processing `arr[i]`, `s` is the parity of the prefix ending at `i`, and `cnt[p]` is the number of prefixes of parity `p` seen so far. Every odd-sum subarray has a unique right endpoint `i`, and for that endpoint exactly the earlier prefixes of parity `1 - s` give an odd sum; adding `cnt[1 - s]` counts each of them once. Subarrays are therefore partitioned by their right endpoint - none is missed and none is counted twice - and the running modulo only discards multiples of the modulus.

## Complexity

- **Time:** `O(n)` - one pass, constant work per element.
- **Space:** `O(1)` - two counters and a parity.

## Edge cases

- All even elements: the answer is `0`, since every sum stays even.
- A single odd element: `1`.
- All odd elements: only subarrays of odd length have odd sums.
- Very large answers: reduce modulo at every step; the counters themselves stay below `n`.
- Alternating parities: prefixes flip constantly, and each element contributes all earlier opposite-parity prefixes.
