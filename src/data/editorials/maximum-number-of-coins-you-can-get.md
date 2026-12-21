There are `3n` coin piles. Each round you pick any three piles, Alice takes the largest, you take the second largest, and Bob takes the smallest, until nothing remains. Return the maximum total you can collect. With up to `10^5` piles, the trap is to simulate rounds or to assume that always grabbing the three largest piles is optimal; the piles are unordered, and what matters is which rank each player ends up with after sorting.

## Approach

- Sort the piles ascending, writing them as `a[0] <= ... <= a[3q-1]` with `q = n/3`.
- Bob can always be given the `q` smallest piles. He receives the smallest pile of every triple, and handing him a globally small pile never reduces what Alice or you can take.
- Among the remaining `2q` piles, Alice takes the maximum in every round, so she ends up with the larger pile of each pair. Pair the remaining piles in sorted order: `(a[q], a[q+1])`, `(a[q+2], a[q+3])`, and so on. In each pair Alice takes the larger and you take the smaller.
- Your total is therefore `a[q] + a[q+2] + ... + a[3q-1]`: every second element of the sorted array starting at index `q`.

```text
sort piles ascending
q = len(piles) / 3
total = 0
for i = q to len(piles) - 1 step 2:
    total += piles[i]
return total
```

Sort the piles descending as `b1 >= b2 >= ... >= b3q` and suppose your `q` piles are `y1 >= ... >= yq`. In the round where you received `y_i`, Alice received a pile strictly larger than `y_i`. For every `j <= i` we have `y_j >= y_i`, and Alice's pile in round `j` is larger than `y_j`, hence at least `y_i`. That produces `i` Alice piles and `i` of your piles all at least `y_i`, so `y_i <= b(2i)` and your total is at most `b2 + b4 + ... + b(2q)`. The strategy "pick the two largest remaining piles plus the smallest" attains it: Alice takes `b1`, you take `b2`, Bob takes a small pile, and the same argument repeats on the rest. The bound is tight, so the sorted-index sum is optimal.

## Complexity

- **Time:** `O(n log n)` for the sort, then a linear scan.
- **Space:** `O(1)` extra beyond the input array.

## Edge cases

- Exactly three piles: you receive the middle-valued one.
- Duplicate pile sizes: the rank argument uses positions, so ties are harmless.
- All piles equal: you collect `q` piles.
- `q = 1`: the loop adds the second-largest pile only.
