We can swap any two characters of a binary string, and want the fewest swaps that make it alternating, or `-1` if that is impossible. The length is at most 1000, so trying all swap sequences is unnecessary; what matters is the counts of zeros and ones. An alternating string is completely determined by its starting bit, and a swap can fix two wrong positions at once. The naive trap is to simulate adjacent swaps: the problem allows swapping arbitrary positions, which is much cheaper to reason about.

## Approach

First count zeros (`n0`) and ones (`n1`). Adjacent positions alternate, so the counts can differ by at most one; otherwise return `-1`.

For a target pattern, define `calc(c)` where `c` is the bit expected at index 0. At index `i` the expected bit is `c XOR (i mod 2)`. Count positions where the actual bit differs. A mismatch is either a zero where a one belongs or a one where a zero belongs, and the counts of those two kinds are equal because the string and target have the same number of zeros and ones. One swap exchanges one of each kind, fixing two mismatches, so the number of swaps is `mismatches / 2`.

If the counts are equal, either starting bit is feasible, so take the smaller of `calc(0)` and `calc(1)`. If one count is larger, the alternating string must start with that majority bit: `calc(0)` when zeros are more numerous, `calc(1)` when ones are.

```text
calc(c):
    mismatches = 0
    for i, ch in s:
        expected = c XOR (i mod 2)
        if integer(ch) != expected:
            mismatches += 1
    return mismatches / 2

n0 = count of '0' in s
n1 = length(s) - n0

if absolute_value(n0 - n1) > 1:
    return -1

if n0 == n1:
    return min(calc(0), calc(1))
return calc(0 if n0 > n1 else 1)
```

The feasibility test is exact because alternating strings of length `n` exist precisely when the two counts differ by at most one. For a feasible target, each swap can repair at most one pair of opposite mismatches, giving a lower bound of `mismatches/2`; swapping any mismatched zero with any mismatched one achieves that bound. Choosing the only possible start when counts differ, or the better of the two when they tie, therefore gives the global minimum.

## Complexity

- **Time:** `O(n)` - at most two linear mismatch scans after counting.
- **Space:** `O(1)` - only counts and the current mismatch total are stored.

## Edge cases

- Length one: already alternating, so zero swaps.
- Already alternating: both mismatch counts are zero.
- Counts differing by more than one, such as `"1110"`: impossible, return `-1`.
- Equal counts: both starting bits are valid and the cheaper one is chosen.
- All zeros or all ones with length greater than one: impossible.
- A string needing swaps in both directions: mismatches come in opposite pairs, so the division by two is exact.
