Count the subarrays of `nums` whose product is even. A product is even exactly when at least one factor is even, so the parity of each element is the only thing that matters - magnitudes are irrelevant. Enumerating all $O(n^2)$ subarrays is too slow for $n = 10^5$. A common detour is to count odd-product subarrays (runs of odd values) and subtract from the total; the reference does something simpler and more direct: it counts, for each right endpoint, how many starts work.

## The key observation

Fix the right endpoint `i`. A subarray `nums[s..i]` has an even product iff it contains at least one even number, i.e. iff `s` is at most the last even index seen so far. If `last` is that index, the valid starts are `0, 1, ..., last` - exactly `last + 1` of them. If no even number has appeared yet (`last = -1`), none are valid.

## Approach

Sweep left to right with two variables: `last`, the most recent even index (initially `-1`), and `ans`. At each index, update `last` when the value is even, then add `last + 1` to `ans`.

```text
ans = 0
last = -1
for i, v in nums:
    if v % 2 == 0:
        last = i
    ans += last + 1
return ans
```

After processing index `i`, `last` is the largest even index in `0..i` (or `-1`), and `ans` is the number of even-product subarrays ending at or before `i`. The argument above shows the count for subarrays ending exactly at `i` is `last + 1`: every such subarray with start `<= last` contains the even element at `last`, and every one with start `> last` consists only of odd numbers, whose product is odd. Summing these disjoint-by-endpoint counts gives the total. The accumulation can exceed 32 bits - with all elements even every subarray counts, up to $n(n+1)/2 \approx 5\cdot 10^9$ - so use 64-bit arithmetic.

## Complexity

- **Time:** $O(n)$ - one pass, constant work per element.
- **Space:** $O(1)$ - two scalars.

## Edge cases

- All odd: `last` never moves, every term is 0, returns 0.
- All even: every subarray counts, returns $n(n+1)/2$.
- First element even: `last = 0`, so each index contributes at least 1.
- A single even element surrounded by odds: it is counted in every subarray that covers it.
- Large `n`: the answer overflows 32-bit, so accumulate in a 64-bit type.
- Odd composites like 9 or values equal to 1: parity decides, so they behave exactly like any odd number.
