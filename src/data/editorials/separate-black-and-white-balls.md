A binary string of up to 10^5 characters, `'1'` for black balls and `'0'` for white. Each step swaps two adjacent balls; group all black balls on the right and all white balls on the left with the minimum number of steps. The trap is simulating the swaps on the actual string - each swap costs `O(n)` in a naive string rebuild, giving `O(n^2)` - or losing track of the target: the final string is all `0`s followed by all `1`s, so every black ball must end up to the right of every white one.

## The key observation

An adjacent swap exchanges a `1` and a `0`, changing the number of inversions - pairs `(i < j)` with `s[i] = '1'`, `s[j] = '0'` - by exactly one. The sorted target has zero inversions, and until it is reached some adjacent inverted pair exists, so swapping it always remains possible. Therefore the minimum number of steps is exactly the initial inversion count: every swap fixes at most one inversion, and exactly that many swaps suffice.

## Approach

Scan from the right, keeping `cnt` = number of `1`s already seen (all of them to the right of the current index). When the current character is `1`, it has to cross every `0` to its right; that number is the positions to its right minus the `1`s among them, i.e. `(n - i - 1) - cnt`. Add it, then increment `cnt`.

```text
ans = 0, cnt = 0
for i = n-1 down to 0:
    if s[i] == '1':
        cnt += 1
        ans += n - i - cnt
return ans
```

The expression `n - i - cnt` (after incrementing `cnt`) equals `(n - i - 1) - (cnt - 1)`, the count of zeros strictly right of `i`. Summing over all `1`s is precisely the inversion count: each inversion is attributed to its left `1` and the `0` on its right. By the observation above this is both a lower bound (each swap removes at most one inversion) and achievable (bubble sort removes exactly one per swap), so it is the minimum.

## Complexity

- **Time:** `O(n)` - one right-to-left pass.
- **Space:** `O(1)` beyond the input string.

## Edge cases

- Already grouped (`"0111"`, `"000"`): no inversions, answer `0`.
- All black or all white: answer `0`.
- `"100"`: the single `1` crosses two zeros, answer `2`.
- `"101"`: the first `1` has one zero to its right, the middle `0` is handled by the second `1` contributing nothing, answer `1`.
- Worst case `10^5/2` ones followed by `10^5/2` zeros: the answer is about `2.5 * 10^9`, which overflows a 32-bit integer - accumulate in a 64-bit type.
