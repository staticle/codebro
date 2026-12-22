Given an array, we may replace every occurrence of one value `x` with another value `y` (`x != y`) at most once, and want the maximum number of equal adjacent pairs. With `n` up to `10^5` and values up to `10^9`, the naive trap is trying every ordered pair of values and recounting the array, which is far too slow, or overlooking that existing equal pairs are already safe and that a replacement can only affect pairs containing `x`.

## The key observation

An adjacent pair `(a, b)` with `a == b` stays equal no matter what we replace, so count those unconditionally. An unequal pair can become equal only if the replacement turns one of its values into the other - that is, only if the unordered pair `{a, b}` is exactly `{x, y}`. Conversely, replacing `x` by `y` makes every unequal adjacent pair whose values are `{x, y}` equal (in either order), and changes no other unequal pair into an equal one: a pair `(x, z)` with `z != y` becomes `(y, z)` and stays unequal, and pairs not containing `x` are untouched.

## Approach

One pass over adjacent positions. Equal pairs increment `equal`. For unequal pairs, normalize the pair as `(min, max)`, count it in a hash map, and track the largest count `best`. The answer is `equal + best`; when `best` is 0 (every adjacent pair already equal, or only one distinct value exists) we perform no operation and the answer is just `equal`.

```text
cnt = {}
equal = best = 0
for i in 0..n-2:
    a, b = nums[i], nums[i+1]
    if a == b:
        equal += 1
    else:
        key = (min(a,b), max(a,b))
        cnt[key] += 1
        best = max(best, cnt[key])
return equal + best
```

For any allowed replacement `x -> y`, the number of equal pairs is `equal` plus the number of unequal pairs with key `{x, y}`, which is at most `equal + best`. Choosing the key that attains `best` (its two values are distinct by construction) achieves `equal + best`, and doing nothing achieves `equal`. Hence the maximum is exactly `equal + best`.

## Complexity

- **Time:** `O(n)` - a single pass with `O(1)` average map operations.
- **Space:** `O(n)` for the map, which holds at most `n - 1` keys.

## Edge cases

- All adjacent pairs already equal: `best = 0`, answer `n - 1`.
- `n = 2`: either already equal, or one replacement makes the pair equal - both give 1.
- Alternating values such as `[1,2,1,2,1]`: the dominant unordered pair appears four times, answer 4.
- A value appearing in several different neighbor pairs: only one key can be chosen, so the maximum key count is used, not the sum.
- Large values: the map key handles them; no coordinate array is needed.
- Only one distinct value: no valid `x != y` exists, but no operation is needed.
- Equal pairs are counted once each and are never broken by a replacement.
