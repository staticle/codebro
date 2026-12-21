We have `m` devices with exactly `n` units each, a device's rating is the minimum capacity among its units, and an operation takes one unit from a device that has not been a source before and adds it to any other device. We want the maximum possible sum of ratings. The trap is greedy transfer-by-transfer thinking: moving a unit can raise the source's rating but silently drags the receiver's rating down, because the received unit may become the new minimum.

## The key observation

A device can be a source at most once, so it loses at most one unit. With `n >= 2`, its remaining units still include at least one of its two smallest, so its final rating is at most its second-smallest capacity — the sum is capped by the sum of all second-smallest values. Now track the global minimum `mn`: its holder either keeps it (that device's rating is at most `mn`) or donates it (the receiver's rating drops to at most `mn`). Either way some device loses at least `mn2 - mn`, where `mn2` is the smallest second-smallest across devices.

## Approach

If `n == 1`, using any device empties it (rating 0) and no transfer can beat keeping everything, so return the sum of all units. Otherwise sort each row, accumulate the second entries into `ans`, track `mn` (smallest first entry) and `mn2` (smallest second entry), and return `ans - (mn2 - mn)`.

```text
if n == 1: return sum of all units
ans = 0; mn = +infinity; mn2 = +infinity
for each device row:
    sort row ascending
    ans += row[1]
    mn2 = min(mn2, row[1])
    mn = min(mn, row[0])
return ans - (mn2 - mn)
```

The construction behind the formula: every device donates its smallest unit as a source, and all donations land on `D*`, the device with the smallest second entry, which never donates. Every other device's rating becomes its second-smallest; `D*` collects the global minimum, so its rating becomes `mn` instead of `mn2`. Total: sum of second-smallest values minus `mn2` plus `mn` — exactly the returned expression, and the bound above shows it is optimal. Note `mn <= mn2` always holds, since the device achieving `mn2` has a first entry at most `mn2`, so the correction never overshoots.

## Complexity

- **Time:** `O(m n log n)` for sorting each device's units; the minima scan is linear.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `n == 1`: any operation zeroes the source device; doing nothing and returning the total sum is optimal.
- `mn == mn2` (two devices share both the smallest minimum and smallest second entry): the correction is 0 and the answer is the plain sum of second-smallest values.
- Ties for `D*`: any device with the smallest second entry works as the donation target.
- Donations can stack on one device; only the smallest donated value matters for its rating.
- Values are only compared, so their magnitude is irrelevant.
