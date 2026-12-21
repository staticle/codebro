For every `i` from 1 to `n`, square it and decide whether the decimal digits of `i * i` can be cut into contiguous pieces whose numeric values add up to `i`; sum the squares of those that can. With `n <= 1000`, `i * i` has at most seven digits, so exhaustive search over cut positions is cheap. The naive traps are adding single digits instead of multi-digit pieces, rejecting pieces with leading zeros, and forgetting that a piece may span the whole square.

## Approach

Let `s` be the decimal representation of `i * i`, and let `check(pos, rem)` ask whether the suffix `s[pos:]` can be partitioned into pieces summing to `rem`. At `pos == len(s)` the suffix is empty, so it succeeds exactly when `rem == 0`. Otherwise try every end `j >= pos`, building the piece value `y = y * 10 + digit` incrementally, and recurse on `check(j + 1, rem - y)`. If `y > rem`, stop extending: digits are non-negative, so `y` only grows and no longer piece can fit the remaining budget.

```text
function check(s, pos, rem):
    if pos >= len(s): return rem == 0
    y = 0
    for j in pos .. len(s) - 1:
        y = y * 10 + int(s[j])
        if y > rem: break
        if check(s, j + 1, rem - y): return true
    return false

ans = 0
for i in 1 .. n:
    x = i * i
    if check(str(x), 0, i): ans += x
return ans
```

Every partition of the suffix is uniquely described by the length of its first piece plus a partition of the rest, and the loop enumerates all first-piece lengths. By induction on the suffix length, `check(pos, rem)` returns true exactly when some partition of `s[pos:]` sums to `rem`: the base case is exact, and the step accepts when a first piece `y` leaves a suffix that can make `rem - y`. The prune is safe because remaining piece values are non-negative - once `y > rem`, extending the piece only increases it, and adding further pieces cannot bring the total back down. Hence `i` is counted exactly when its square has a valid partition, and `ans` is the punishment number.

## Complexity

- **Time:** $O(n \cdot 2^{d-1} \cdot d)$ in the worst case, where $d$ is the number of digits of $n^2$ ($d \le 7$): up to $2^{d-1}$ cut patterns per candidate, each costing $O(d)$ digit work. The prune makes the real work far smaller.
- **Space:** $O(d)$ recursion depth.

## Edge cases

- `i = 1`: `"1"` is trivially the single piece 1.
- Leading zeros: `i = 10` gives `"100"`, split as `"10"` and `"0"`; the incremental value reads `"00"` as 0.
- `n = 1`: the answer is 1.
- A square equal to `i` as one piece happens only for `i = 1`.
- `y == rem` is not pruned: the remaining suffix may still be all zeros.
- Extremes: `1000 * 1000 = 1000000` fits comfortably in 32 bits, and so does the total sum.
