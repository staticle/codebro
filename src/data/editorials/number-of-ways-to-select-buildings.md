Pick three buildings `i < j < k` such that no two consecutive picks have the same type - the selected string must be `010` or `101`. With `n` up to `10^5`, enumerating triples is `O(n^3)` and even enumerating pairs is too slow. The constraint that matters is that the pattern is fixed once the middle building is chosen: the first and last must both be the opposite type.

## Approach

Count in one pass. Let `l[t]` be the number of type-`t` buildings strictly to the left of the current position and `r[t]` the number strictly to the right, initialized from the totals. For each building `x` in order: remove it from `r` (it is not to the right of itself), add `l[1-x] * r[1-x]` to the answer (every left/right pair around `x` as the middle forms a valid alternating triple), then add it to `l`. The reference packs the types as integers `0`/`1` and uses `x ^ 1` for the opposite type.

```text
l = [0, 0]
r = [count('0'), count('1')]
ans = 0
for x in types(s):
    r[x] -= 1
    ans += l[x ^ 1] * r[x ^ 1]
    l[x] += 1
return ans
```

Every valid triple has exactly one middle index, and its pattern is determined by the middle's type: the other two must be `1-x`. At the moment the middle `x` is processed, the decrement has already happened, so `l` holds exactly the buildings before it and `r` exactly those after it; therefore `l[1-x] * r[1-x]` counts precisely the triples whose middle is this building. Summing over all middles counts each triple once, and no invalid triple is ever counted because the two neighbors are forced to differ from the middle and hence from each other.

## Complexity

- **Time:** `O(n)` - one pass with constant work per building.
- **Space:** `O(1)` beyond the string.

## Edge cases

- `n = 3`: either the three alternate (`010` or `101`) or the answer is 0.
- A uniform string: one of `r` is always 0, so the answer is 0.
- `"001"` or `"110"`: no opposite type on both sides of any middle, answer 0.
- A fully alternating string: nearly every choice of middle contributes.
- The count can reach the order of `10^14` (`C(10^5,3)`), so fixed-width languages must return a 64-bit integer even though the signature says `int`.
