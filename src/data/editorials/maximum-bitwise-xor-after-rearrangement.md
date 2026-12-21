Rearrange `t` to maximize the integer value of `s XOR t`, with `n` up to `2 * 10^5`. Building an actual optimal permutation and XOR-ing is the naive trap; it is unnecessary, because XOR is bitwise and the value of a bit position depends only on how many `1`s land there - not on which specific characters produce them.

## The key observation

Scan `s` from the most significant position. At each position, the bit is `1` exactly when the paired character of `t` differs from `s[i]`. Since every earlier position outweighs all later ones combined, greedily spend an opposite character whenever one remains; only fall back to a same character when no opposite is left. The entire state is a count of available `0`s and `1`s in `t` - two numbers - so the greedy runs in one linear pass without materializing any permutation.

## Approach

Count `cnt[0]` and `cnt[1]` over `t`. Walk `s` left to right with an output array of `'0'`s. At position `i` with `x = s[i]`: if `cnt[x ^ 1] > 0`, consume an opposite character and write `'1'`; otherwise consume a matching character (`cnt[x]--`) and leave `'0'`. Join the array.

```text
cnt = [count of '0' in t, count of '1' in t]
ans = array of n zeros
for i in 0..n-1:
    x = s[i]
    if cnt[x ^ 1] > 0:
        cnt[x ^ 1] -= 1
        ans[i] = '1'
    else:
        cnt[x] -= 1
return join(ans)
```

## Complexity

- **Time:** `O(n)`.
- **Space:** `O(n)` for the output string (`O(1)` beyond it).

## Edge cases

- `t` is all one bit: every position falls back to the same-character branch, producing `0` everywhere.
- `s` all zeros with plenty of `1`s in `t`: the output is all ones - the maximum possible.
- Unequal availability: the fallback branch keeps totals consistent because every character of `t` is consumed exactly once across the `n` positions.
- `n = 1`: a single greedy choice decides the bit.
- The greedy never needs to look ahead: spending an opposite character now can only help the current, most significant, position.