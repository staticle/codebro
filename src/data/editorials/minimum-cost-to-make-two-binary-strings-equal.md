You are given two binary strings `s` and `t` of length up to $10^5$ and three positive costs: `flipCost` to flip one character, `swapCost` to swap two positions within one string, and `crossCost` to swap `s[i]` with `t[i]`. Make `s` equal to `t` at minimum total cost. The trap is treating positions independently or reaching for a DP: the operations couple positions, but the coupling collapses into counting two kinds of mismatch.

## The key observation

Only mismatched positions matter, and each mismatch has a type depending on which string holds the `'1'`: type A means `s[i] = '0', t[i] = '1'`, type B means `s[i] = '1', t[i] = '0'`. Let `a` and `b` be the two counts, with `mx = max(a, b)` and `mn = min(a, b)`. A flip fixes one position. A within-string swap fixes one A and one B together. A cross-swap changes a position's type (A becomes B or vice versa) without fixing anything by itself.

## Approach

Evaluate three strategies and take the minimum:

1. Flip every mismatch: `(a + b) * flipCost`.
2. Swap-pair: `mn * swapCost + (mx - mn) * flipCost` - each swap fixes one A-B pair, the surplus is flipped.
3. Balance with cross-swaps: with `avg = (a + b) // 2`, cross-swap `avg - mn` majority-type mismatches into the minority type, then `avg` swaps pair everything up, and the `a + b - 2 * avg` leftover is flipped: `(avg - mn) * crossCost + avg * swapCost + (a + b - 2 * avg) * flipCost`.

```text
a = #{i : s[i] = '0', t[i] = '1'}
b = #{i : s[i] = '1', t[i] = '0'}
mx = max(a, b), mn = min(a, b), avg = (a + b) // 2
ans = (a + b) * flip
ans = min(ans, mn * swap + (mx - mn) * flip)
ans = min(ans, (avg - mn) * cross + avg * swap + (a + b - 2 * avg) * flip)
return ans
```

Correctness: suppose `x` cross-swaps convert majority-type mismatches into the minority type. The types become `(mx - x, mn + x)`, and while `x <= (mx - mn) / 2` the number of pairable swaps is `mn + x` and flips fix the remaining `mx - mn - 2x`. Total cost `x * cross + (mn + x) * swap + (mx - mn - 2x) * flip` is linear in `x`, so the optimum sits at an endpoint: `x = 0` gives strategy 2, with strategy 1 covering the case where pairing is not worth it, and `x = floor((mx - mn) / 2) = avg - mn` gives strategy 3. Every candidate is achievable by construction, and linearity says no other mix can beat the best endpoint, so the minimum of the three is exact.

## Complexity

- **Time:** $O(n)$ for the classification pass; the three formulas are $O(1)$.
- **Space:** $O(1)$.

## Edge cases

- Already equal: `a = b = 0`, answer 0.
- One type empty (`mn = 0`): swapping has nothing to pair, strategies 2 and 3 degenerate to flipping.
- `swapCost >= 2 * flipCost`: pairing never pays for itself, strategy 1 wins.
- Costs reach $10^9$ and `n` reaches $10^5$, so totals need 64-bit arithmetic; the references use `long`/`int64`.
