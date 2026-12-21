`pref[i]` is the XOR of `arr[0..i]`, and we must invert that. Recomputing prefix XORs or guessing values is unnecessary: XORing two consecutive prefixes cancels every element except the last one. The naive trap is to build `arr` by simulating forward from `pref[0]` with some assumed next value - there is no such freedom, since each `arr[i]` is forced.

## Approach

- `arr[0] = pref[0]`, because the prefix of length one is just the first element.
- For `i >= 1`, `arr[i] = pref[i-1] XOR pref[i]`: the shared prefix cancels, leaving `arr[i]`.
- Collect the results into a new array and return it. The Python reference expresses the same idea as `[a ^ b for a, b in pairwise([0] + pref)]`, prepending an implicit empty-prefix XOR of `0`.

```text
ans = [pref[0]]
for i = 1 to n-1:
    ans.push(pref[i-1] ^ pref[i])
return ans
```

For `i >= 1`, `pref[i-1] ^ pref[i] = (arr[0] ^ ... ^ arr[i-1]) ^ (arr[0] ^ ... ^ arr[i]) = arr[i]`, since every earlier factor appears twice and `u ^ u = 0`, while `0 ^ arr[i] = arr[i]`. Conversely, the produced array really has `pref` as its prefix XORs: the XOR of `ans[0..i]` telescopes to `pref[i]`, because each interior `pref[j]` appears twice. Hence `ans` is a valid original array, and it is the unique one.

## Complexity

- **Time:** `O(n)` - one XOR per index.
- **Space:** `O(n)` for the output array, plus `O(1)` auxiliary.

## Edge cases

- `n = 1`: return `[pref[0]]`.
- Consecutive equal prefixes, e.g. `pref = [0, 0]`: `arr = [0, 0]`.
- Any repeated value in `pref` means the corresponding `arr[i]` is `0`.
- `pref[i]` up to `10^6`: XOR stays below the next power of two, so no overflow concerns.
- `pref[0]` can be `0`: the first element is then `0`.
- `n = 10^5`: the single linear pass is the reason the pairwise XOR formulation matters.
- Values with many high bits set: fixed-width languages still fit every XOR in 20 bits because both operands are at most `10^6`.
