`n` is the product of the answer's digits, and digits are `0..9` - with `0` or `1` never helping (`1` leaves the product unchanged, `0` would make it zero). The trap is scanning numbers in increasing order and testing digit products: the answer can have dozens of digits for `n` near `10^15` (a power of 2 spreads over many factors), and there is no bound to scan to. Instead, factor `n` into digits.

## The key observation

Two rules decide the answer. First, fewer digits is better: every `d`-digit number is smaller than every `(d+1)`-digit number. Second, for a fixed digit multiset, sorting ascending gives the smallest number. Splitting a digit into smaller factors (`8 -> 2*2*2`) never reduces the product but adds digits, so we want to merge as much as possible - extract factors from 9 down to 2.

## Approach

For `i = 9 .. 2`, divide `n` by `i` as long as it divides evenly, counting how many times. If anything greater than 1 remains, `n` has a prime factor outside `2..7` (or 11, 13, ...) and no digit product can reach it - return `"-1"`. Otherwise concatenate digits `2..9` repeated by their counts, which is already ascending. If no digits were produced, `n` was 1: return `"1"`.

```text
cnt[2..9] = 0
for i = 9 down to 2:
    while n % i == 0:
        n /= i
        cnt[i] += 1
if n > 1: return "-1"
ans = ""
for i = 2 .. 9: ans += str(i) repeated cnt[i]
return ans if ans != "" else "1"
```

Why the factoring order is optimal: splitting a digit into factors never lowers the product but can only add digits, so a minimum-length answer has no beneficial merge left. The largest-first pass performs every merge - `8` over `2,2,2`, `9` over `3,3`, `6` over `2,3`, `4` over `2,2` - so it has the minimum length. Among minimum-length factorizations it takes the largest digit whenever possible, and the sorted result is the smallest: 36 factors as `4 * 9`, giving `"49"`, not `"66"`. The leftover check is exact: digits `2..9` have only the prime factors 2, 3, 5 and 7.

## Complexity

- **Time:** `O(log n)` divisions plus `O(log n)` output digits.
- **Space:** `O(log n)` for the answer (ten counters otherwise).

## Edge cases

- `n = 1`: no digits are needed; `"1"` is the answer (the digit `1` has the right product).
- `n` prime and greater than 7 (e.g. 11): a leftover remains, return `"-1"`.
- `n = 44 = 2*2*11`: the 11 cannot be represented, return `"-1"`.
- `n` itself a digit `2..9`: one factor, the answer is that digit.
- `n = 105`: `3 * 5 * 7`, answer `"357"` - ascending order, not the order of extraction.
