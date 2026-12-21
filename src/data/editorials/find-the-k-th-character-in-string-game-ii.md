The word starts as `"a"` and each operation doubles it: type `0` appends an identical copy, type `1` appends a copy with every letter shifted one forward, wrapping `z` to `a`. With up to 100 operations the final word can have `2^100` characters, and `k` can be as large as `10^14`, so the word can never be built. The naive trap is to generate each level and index it - memory explodes after about 40 operations. The useful structure is that an operation only appends to the right half and leaves the left half untouched.

## The key observation

After `i` operations the word has length `2^i`. Position `k` lies in the second half at some level exactly when it was produced by that operation's copy; otherwise it was already present in the first half. Walking backwards from the level containing `k`, each time the position is in the second half we subtract the half length and record whether that operation shifted the copy (`operations[i-1] == 1`). At the end the position is `1`, the original `"a"`, shifted by the recorded count.

## Approach

Let `n` be the smallest power of two with `n >= k` and `i = log2(n)`: later operations only extend the word past `k`, so only the first `i` matter. Then descend:

- If `k > n/2` the position is in the second half: `k -= n/2` and `d += operations[i-1]`.
- Halve `n` and decrement `i`.
- At `n == 1` return `chr(ord('a') + d % 26)`.

This is exactly the reference `kth_character`.

```text
n = 1; i = 0
while n < k:
    n *= 2; i += 1
d = 0
while n > 1:
    if k > n // 2:
        k -= n // 2
        d += operations[i - 1]
    n //= 2
    i -= 1
return chr(ord("a") + d % 26)
```

Invariant: before each step, the character at position `k` of the word after `i` operations equals `"a"` shifted by `d`. The first half of that word is the word after `i-1` operations, and the second half is its copy, shifted by one more letter exactly when `operations[i-1] == 1`. So a position in the first half keeps `k`, while a position in the second half maps to `k - n/2` with the shift added - both preserve the invariant. When `n = 1` only the original letter remains, so the invariant gives the answer. Positions are valid because `k <= 2^i` by the choice of `n`.

## Complexity

- **Time:** `O(log k)` - at most about 47 halvings for `k <= 10^14`.
- **Space:** `O(1)` - two counters.

## Edge cases

- `k = 1`: the loop does not run and the answer is `"a"`.
- All operations type `0`: `d` stays 0, so the answer is always `"a"`.
- Shifts wrap around: `d % 26` maps 26 back to `"a"`.
- `k = n/2` exactly: the comparison is strict, so the position stays in the first half.
- Extra operations after level `i` are ignored - they only affect positions beyond `k`.
