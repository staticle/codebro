There are `n` heroes and `m` monsters. Hero `i` can defeat every monster whose power is at most `heroes[i]`, a hero's health never drops, and several heroes may each defeat the same monster. Every hero earns the coins of all monsters it can defeat, and we want the best total for each hero independently. With `n` and `m` up to `10^5`, the direct double loop is `O(nm)` - the trap - and sorting only one side does not remove the per-hero scan.

## The key observation

For a hero of power `h`, the set of beatable monsters is exactly `{j : monsters[j] <= h}` - no ordering or exhaustion constraint exists, since each hero fights alone. All coin values are positive, so the best strategy is to defeat every beatable monster; the answer for the hero is simply the sum of their coins. That is a prefix sum over monsters sorted by power, queried with a binary search.

## Approach

Sort the monster indices by power, keeping each monster's coins aligned with its power. Build prefix sums of the coins in that order. For each hero, `bisect_right` on the sorted powers gives the count of monsters with power at most `h`, and the prefix sum at that index is the hero's answer.

```text
idx = indices 0..m-1 sorted by monsters[idx]
s[0] = 0
for i in 0..m-1:
    s[i + 1] = s[i] + coins[idx[i]]
powers = [monsters[j] for j in idx]

ans = []
for h in heroes:
    i = bisect_right(powers, h)
    ans.append(s[i])
return ans
```

The sorted order makes `powers` non-decreasing, so `bisect_right(powers, h)` returns exactly the number of monsters a hero of power `h` can defeat: every entry before it is `<= h` by the search invariant, and the entry at it (if any) is `> h`. The prefix array satisfies `s[i] =` the total coins of the first `i` weakest monsters, so `s[i]` is the sum over precisely the beatable set. Since all coins are positive and there is no cap on how many monsters a hero may fight, no subset of that set can beat the full sum. Heroes are independent, so answering each one from the same precomputation is optimal for all of them.

## Complexity

- **Time:** `O(m log m + n log m)` - sort the monsters, then one binary search per hero.
- **Space:** `O(m + n)` for the index list, prefix sums, and answers.

## Edge cases

- No hero strong enough: every answer is `0` (e.g. heroes `[4,4]` versus monsters `[5,7,8]`).
- A hero stronger than everything: it gets the total of all coins.
- Ties in monster power: `bisect_right` includes all equal entries, and all of them are beaten.
- Ties in hero power: both get the same answer.
- Monster powers up to `10^9` and coins up to `10^9`: the sum can reach `10^14`, so the output needs 64-bit values.
- One hero, one monster: either the coins or zero.
