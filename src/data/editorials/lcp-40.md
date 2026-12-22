Pick exactly `cnt` of the `N` cards; if the chosen sum is even it scores that sum, otherwise it is invalid. Return the largest valid score, or `0` if none exists. The naive trap is thinking that the top `cnt` cards are always the answer: when their sum is odd, the best valid choice must trade a card, and the trade is easy to get wrong. Checking all subsets is exponential.

## Approach

Sort the cards and start from `T`, the `cnt` largest, with sum `ans`. If `ans` is even, no other `cnt`-subset can have a larger sum, so return it. If `ans` is odd, the answer is the best set obtained from `T` by a single swap that changes parity: exchange an inside card for an outside card of opposite parity. The best swap of each kind uses the extremes:

- inside even `miEven` with outside odd `mxOdd`: `ans - miEven + mxOdd`
- inside odd `miOdd` with outside even `mxEven`: `ans - miOdd + mxEven`

```text
sort cards ascending
ans = sum of the last cnt cards
if ans is even: return ans
mxOdd = mxEven = -infinity
for x in cards[0 .. n-cnt-1]:
    if x is odd: mxOdd = x  else: mxEven = x
miOdd = miEven = infinity
for x in cards[n-cnt .. n-1] reversed:
    if x is odd: miOdd = x  else: miEven = x
ans = max(ans - miEven + mxOdd, ans - miOdd + mxEven, -1)
return 0 if ans < 0 else ans
```

Why one swap suffices: let `S` be any valid even-sum `cnt`-subset and let `R` and `A` be the cards removed from and added to `T`. The parity of the sums differs, so among `R × A` there is a pair of opposite parity. Swapping exactly that pair yields an even sum, and because every removed card is at least every added card, it is at least as good as `S`. Hence some single swap is optimal, and the two extreme swaps above dominate all single swaps. The `-1` covers "no parity-changing swap exists", e.g. `cnt = n`.

## Complexity

- **Time:** $O(n \log n)$ for the sort, then $O(n)$.
- **Space:** $O(1)$ beyond the sort.

## Edge cases

- Top `cnt` sum already even: returned immediately.
- No valid choice, e.g. `cards = [3,3,1], cnt = 1`: `0`.
- `cnt = n`: no outside card, so an odd total gives `0`.
- All cards even: any choice is valid.
- All cards odd: validity depends on `cnt` being even.
- Duplicates: sorting and parity handling treat equal values identically.
