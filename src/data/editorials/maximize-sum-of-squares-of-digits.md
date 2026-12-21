Find the `num`-digit positive integer whose digit sum is exactly `sum` and whose score - the sum of squares of its digits - is maximal; break ties by returning the largest such integer. With `num <= 2 * 10^5` and `sum <= 2 * 10^6`, searching over numbers is hopeless, and even enumerating digit multisets is exponential. The trap is treating this as a search problem at all: the score has a clean exchange structure.

## The key observation

A digit `d` contributes `d^2` for a digit-sum cost of `d`, so its score per unit of sum is `d` itself - bigger digits are strictly more efficient. Swapping two digits `a >= b + 2` into `a - 1` and `b + 1` keeps the sum but lowers the score by `2(a - b - 1) > 0`, a strict loss. So an optimal multiset is as many `9`s as possible, then one remainder digit, then zeros.

## Approach

The reference solution is direct arithmetic:

1. If `num * 9 < sum`, no `num`-digit number reaches the sum; return the empty string.
2. Split `sum` into `k = sum / 9` nines and a remainder `s = sum % 9`.
3. Write `k` nines, then the single digit `s` if it is nonzero, then pad with zeros up to `num` digits.
4. Return the string.

```text
if num * 9 < sum:
    return ""
k, s = divmod(sum, 9)
ans = "9" * k
if s:
    ans += str(s)
ans += "0" * (num - len(ans))
return ans
```

The exchange argument shows no optimal number contains two digits differing by at least `2`, so its digits are `9`s, one smaller digit, and zeros; the sum forces exactly `k` nines and one digit `s`. The tie-break asks for the maximum integer among all optimal arrangements, which is the descending arrangement: nines first, then `s`, then zeros. Feasibility of the layout is automatic: `s > 0` implies `k < num`, since `k = num` would force `sum = 9 * num` and `s = 0`, so the remainder digit never overflows the width, and with `k >= 1` the leading digit is a nine.

## Complexity

- **Time:** `O(num)` - building the output string.
- **Space:** `O(num)` for the answer.

## Edge cases

- `sum > 9 * num`: infeasible, return `""`, e.g. `num = 1, sum = 10`.
- `sum` divisible by `9`: pure nines followed by zeros, no remainder digit.
- `sum < 9`: a single digit followed by zeros, e.g. `num = 3, sum = 5` gives `"500"`.
- Tie among arrangements: `"98"` beats `"89"` at equal score, which the descending layout guarantees.
- `num = 1`: the answer is the digit `sum` itself, or `""` when `sum > 9`.
