We must permute `nums1` to maximize the number of indices where it beats `nums2`. With `n` up to `10^5`, trying permutations is hopeless, and even sorting both arrays and pairing them position by position is wrong: it can spend a huge card on a demand it did not need to beat and leave a small card against a demand it cannot beat. The right picture is a card game: sort the cards and the demands, then either beat the smallest open demand with the smallest available card or sacrifice the weakest card against the largest demand.

## Approach

Sort `nums1`. Sort the indices of `nums2` by their values, producing pairs `(value, original index)`. Keep two pointers into that list: `i` for the smallest unassigned demand and `j` for the largest. Process the cards in increasing order.

If the current card `v` is at most `t[i].value`, it cannot beat any remaining demand, so place it against the largest one (`t[j]`) and decrement `j` - that slot is a lost cause, and using the largest demand preserves the easier ones. Otherwise `v` beats the smallest demand; assign it there and increment `i`. Write every assignment into `ans` at the demand's original index.

```text
sort nums1 ascending
t = [(nums2[i], i) for i in 0..n-1], sorted by value
ans = new array of n
i = 0
j = n - 1
for v in nums1:
    if v <= t[i].value:
        ans[t[j].index] = v
        j -= 1
    else:
        ans[t[i].index] = v
        i += 1
return ans
```

At every step `t[i..j]` is exactly the set of unfilled positions, so the result is a permutation of `nums1`. If the smallest card cannot beat the smallest demand, it cannot beat any, so that card loses wherever it goes; parking it on the largest demand costs nothing that a bigger card could not recover. If it can win, matching it to the smallest demand is safe by exchange: in an optimal assignment where this card is used elsewhere, swap it with the card on the smallest demand - the swapped card is at least as large, so it still wins wherever the smaller one won, and the smaller one now wins the easiest demand. Repeating the exchange never reduces the number of wins, so the greedy count is optimal.

## Complexity

- **Time:** `O(n log n)` - two sorts plus one linear pass.
- **Space:** `O(n)` for the index list and the answer.

## Edge cases

- All cards too small: every position is a sacrifice and any permutation is optimal.
- All cards win: each smallest card takes the smallest demand.
- Ties: the comparison is strict `>`, so an equal card is treated as a loss and sacrificed.
- Duplicate values on either side are handled by the pair list, which keeps indices distinct.
- `n = 1`: returns either the winning card or the only card.
- Values up to `10^9` only matter for ordering.
