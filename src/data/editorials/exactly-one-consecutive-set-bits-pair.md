The question is whether `n`'s binary representation contains exactly one adjacent pair of set bits - exactly one index `i` where bits `i` and `i + 1` are both 1. With `n` up to $10^5$ any bit scan is instant; the trap is counting runs of 1s and demanding a run of length exactly 2, because `111` is one run of three yet contains two adjacent pairs and must be rejected.

## Approach

Scan bits from the least significant end while remembering the previous bit. Each step examines exactly one adjacent pair; record the first pair seen and bail out the moment a second appears.

```text
vis = false
pre = 0
while n > 0:
    cur = n & 1
    if pre == 1 and cur == 1:
        if vis: return false
        vis = true
    pre = cur
    n = n >> 1
return vis
```

The invariant is that at every iteration `cur` is the next bit going upward and `pre` is the bit just below it, so the body inspects every adjacent pair exactly once, from the bottom of the representation up. The flag enforces "at most one" by returning false on the second sighting, and the final `return vis` enforces "at least one". For `n = 0` the loop never runs and the answer is false, which matches the definition: no bits, no pairs.

## Complexity

- **Time:** `O(log n)` - one iteration per bit.
- **Space:** `O(1)` - two flags.

## Edge cases

- `n = 0` and `n = 1`: no adjacent pair exists, false.
- `n = 3` (`11`): one pair, true.
- `n = 7` (`111`): overlapping pairs at positions (0,1) and (1,2), false.
- `n = 6` (`110`) and `n = 12` (`1100`): a single pair each, true.
- Isolated set bits like `101`: zero pairs, false.
- A pair touching the top bit still counts, as `110` shows.
