You own `inventory[i]` balls of color `i`. Selling a ball of a color pays its current count of that color, then decrements it. Sell exactly `orders` balls to maximize the total value, returning it modulo `10^9 + 7`. Both `orders` and each count can be up to `10^9`, so the trap is simulating sales one at a time - or even popping a max-heap once per ball. The second trap is delaying the modulus and overflowing 64-bit arithmetic.

## The key observation

Every sale should take from a color with the largest current count: if you sell value `v` while `v' > v` exists, swapping the two sales increases the total. So the process is fixed: keep selling the current maximum. Counts therefore move in batches - all colors at one level drop together to the next distinct level - and each batch is an arithmetic series.

## Approach

Sort `inventory` descending. Each iteration takes the current maximum `inventory[0]` and counts how many colors share it by advancing `i` while `inventory[i] >= inventory[0]` (`inventory[0]` mutates as levels drop). Let `nxt` be the next distinct count below (or 0), `cnt = i` the number of colors at the current level, `x = inventory[0] - nxt` the height of the band, and `tot = cnt * x` the balls in it.

- If `tot <= orders`, sell the whole band: add the arithmetic series from `nxt + 1` to `inventory[0]`, once per color; set `inventory[0] = nxt`; subtract `tot` from `orders`.
- Otherwise the order ends inside the band: `decr = orders // cnt` full rounds sell `inventory[0]` down to `inventory[0] - decr + 1` for every color, and the `orders % cnt` leftovers sell at `inventory[0] - decr`.

Reduce modulo `10^9 + 7` after each iteration.

```text
sort inventory descending
ans = 0, i = 0
while orders > 0:
    while i < n and inventory[i] >= inventory[0]: i += 1
    nxt = inventory[i] if i < n else 0
    cnt = i, x = inventory[0] - nxt, tot = cnt * x
    if tot > orders:
        decr = orders // cnt
        ans += cnt * (inventory[0] - decr + 1 + inventory[0]) * decr / 2
        ans += (inventory[0] - decr) * (orders % cnt)
    else:
        ans += cnt * (nxt + 1 + inventory[0]) * x / 2
        inventory[0] = nxt
    orders -= tot
    ans %= MOD
return ans
```

The invariant: before each iteration `inventory[0]` is the current maximum, the multiset of counts is the real remaining inventory, and `orders` balls remain to sell. Selling the top band is forced by the exchange argument: no sale below the maximum can be better. Within a band every color sells each value before any lower value is touched, so the series sums are exact. The loop terminates because `orders` never exceeds the total inventory: a full band exhausts everything only on the last ball, and a partial band drives `orders` negative.

## Complexity

- **Time:** `O(n log n)` for the sort plus `O(n)` for the sweep - `i` only moves forward and each iteration consumes a level.
- **Space:** `O(1)` beyond the in-place sort.

## Edge cases

- `orders` equals the whole inventory: every ball is sold, the last band ends at 0.
- `orders` smaller than the number of colors: `decr = 0`, every sale is at the maximum.
- Intermediate products exceed 32 bits - use 64-bit arithmetic before the modulus.
- One color: the answer is the top `orders` terms of `v + (v-1) + ...`.
- A single distinct level: the inner advance runs once.
