Given an array `nums` of up to 100 digits, return the smallest index `i` with `i mod 10 == nums[i]`, or `-1`. Because every value is a single digit, only the last digit of the index can ever match, and `i mod 10` repeats every ten positions - index 3, 13, 23 all compare against the same digit. The trap is returning any matching index instead of the smallest: the natural fix is to scan from the left and stop at the first hit rather than collecting matches or scanning backwards.

## Approach

- Walk `i` from 0 to `nums.length - 1`.
- If `i % 10 == nums[i]`, return `i` immediately.
- If the loop finishes with no match, return `-1`.

```text
for i = 0 to len(nums) - 1:
    if i % 10 == nums[i]: return i
return -1
```

The first index returned is the smallest one: indices are visited in increasing order, so every earlier index was already tested and failed. If no index passes the test, `-1` is exactly the required answer. The scan examines each element once and needs no extra storage, so it is `O(n)` time and `O(1)` space - and with `n <= 100` even the constant factors are irrelevant. Only the last digit of `i` matters, so for indices past 9 the comparison wraps around; scanning in order handles that without special cases.

## Complexity

- **Time:** `O(n)` - one comparison per element, at most 100.
- **Space:** `O(1)` - only the loop index.

## Edge cases

- `[0]`: index 0 matches, answer 0.
- `[1, 2, 3, 4, 5, 6, 7, 8, 9, 0]`: no index matches its residue - answer `-1`.
- An array shorter than 10 never compares against a wrapped residue.
- `[4, 3, 2, 1]`: only index 2 matches, answer 2.
- Values are always digits, so `i % 10` - not `i % nums.length` or any other modulus - is the right comparison.
