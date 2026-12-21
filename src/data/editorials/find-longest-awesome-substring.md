An awesome substring can be rearranged into a palindrome by swaps. Swaps realize any permutation, so the condition is purely about counts: at most one character may appear an odd number of times. The string has up to `10^5` digits, so checking every substring's counts is `O(n^2)` and hopeless. The naive trap is exactly that - recomputing parities per candidate - when parities compose with XOR.

## The key observation

Only the parity of each digit's count matters, and there are ten digits: encode the parity vector as a 10-bit mask. The mask of a substring is the XOR of prefix masks at its ends. A substring is awesome iff its mask is `0` (all counts even) or a single bit `1 << v` (one odd count). So for each right end we look for the earliest occurrence of a compatible prefix mask.

## Approach

- Keep `st`, the running XOR mask, and `d`, a map from mask to its earliest index; initialize `d = {0: -1}` for the empty prefix.
- For each index `i` and digit `v` of `s`, flip bit `v` in `st`.
- If `st` was seen before, the substring since then has mask 0: update the answer with `i - d[st]`; otherwise record `d[st] = i`.
- For each `v` in 0..9, if `st ^ (1 << v)` was seen, update the answer with `i - d[st ^ (1 << v)]`.
- Return the best length (initialized to 1).

```text
st = 0, d = {0: -1}, ans = 1
for i, c in enumerate(s):
    st ^= 1 << int(c)
    if st in d: ans = max(ans, i - d[st])
    else: d[st] = i
    for v in 0 .. 9:
        if st ^ (1 << v) in d:
            ans = max(ans, i - d[st ^ (1 << v)])
return ans
```

Every substring `l..i` has mask `st[i] ^ st[l-1]`, and it is awesome exactly when that mask is 0 or one bit. For a fixed right end, the longest such substring uses the earliest matching prefix, which is why only the first occurrence of each mask is stored. Each candidate is therefore tested, and the maximum over all right ends is the answer. Initializing `ans` to 1 covers a single character.

## Complexity

- **Time:** `O(10n)` = `O(n)` - ten mask lookups per character.
- **Space:** `O(2^10)` = `O(1)` - at most 1024 masks in the map.

## Edge cases

- Length 1: always awesome, hence the initial answer 1.
- All counts even for the whole string: mask 0 at the end finds the full length.
- Only one digit may have an odd count; two odd counts cannot form a palindrome.
- Repeated digits: the XOR cancels pairs automatically.
- A substring starting at index 0 works because of the empty-prefix entry `d[0] = -1`.
