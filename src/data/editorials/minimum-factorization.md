Find the smallest positive integer whose digits multiply to `num`, or return `0` if none exists or it does not fit in a 32-bit signed integer. `num` can be as large as `2^31 - 1`. The naive trap is enumerating candidate answers upward and multiplying their digits - the search space is enormous. A subtler trap is extracting factors in ascending order: using `2 * 2 * 2` instead of `8` gives three digits where one suffices, and more digits always means a larger number.

## The key observation

To make the answer small, use as few digits as possible and put the smallest digits in the most significant positions. Greedily dividing by `9, 8, ..., 2` packs the most value into each digit. Any time two digits have a product at most 9, combining them into one digit shortens the answer and makes it smaller; the descending greedy performs exactly those combinations. Digits are produced largest first and prepended to the answer, so the final number reads with the smallest digit first, the smallest arrangement of that digit multiset.

## Approach

- If `num < 2`, return `num` (so `1` maps to `1`).
- Keep `ans = 0` and `mul = 1`.
- For each digit `i` from `9` down to `2`, while `num` is divisible by `i`: divide `num` by `i`, prepend `i` to `ans` via `ans = mul * i + ans`, and multiply `mul` by `10`.
- Return `ans` if `num` is now `1` and `ans` fits in 32-bit signed range; otherwise return `0`.

```text
if num < 2: return num
ans = 0; mul = 1
for i = 9 down to 2:
    while num % i == 0:
        num = num / i
        ans = mul * i + ans
        mul = mul * 10
return ans if num == 1 and ans <= 2^31 - 1 else 0
```

The `mul` counter tracks the decimal place of the next prepended digit, so extracting `8` then `6` from `48` builds `8`, then `68`.

Correctness rests on two claims. First, the greedy leaves `num == 1` exactly when `num` can be written as a product of digits `2..9` - every division removes a valid digit factor, and any leftover greater than 1 has a prime factor above 7, which no digit can supply. Second, the greedy produces the smallest number. For a fixed multiset of digits, ascending order minimizes the value, and the prepend loop builds exactly that order. A factorization containing two digits whose product is at most 9 is not optimal: replacing them by that product shortens it, and fewer digits always means a smaller number. The descending loop performs those combinations first, ending with the shortest reachable factorization, and consuming the largest digit leaves the smallest leading digits for the rest. Finally, the explicit 32-bit check rejects answers that exist mathematically but overflow the return type.

## Complexity

- **Time:** `O(log num)` divisions - each removes a factor of at least 2.
- **Space:** `O(1)` - two integers.

## Edge cases

- `num = 1`: returns `1`.
- Prime factors above 7, e.g. `11` or `13`: leftover is not 1, returns `0`.
- `num = 48`: `8` then `6`, returns `68`.
- `num = 15`: `5` then `3`, returns `35`.
- Single-digit input such as `7`: the loop extracts `7`, returns `7`.
- Overflow, e.g. `2^30` becomes ten `8`s: exceeds `2^31 - 1`, returns `0`.
- `num = 10^9`: needs many digits and overflows, returns `0`.
