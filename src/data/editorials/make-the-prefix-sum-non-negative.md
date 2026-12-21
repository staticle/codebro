One operation moves any element to the end of the array. We want every prefix sum of the final array non-negative, using as few moves as possible; the tests guarantee it is possible, which requires the total sum to be non-negative. Brute force over orderings is out at `n = 10^5`, and two plausible greedies are wasteful: moving every negative element, or sorting all negatives to the end. Moving all negatives does work when the total is non-negative, but usually costs far more moves than necessary - one very negative element can repair several deficits.

## Approach

Scan left to right, keeping `s`, the sum of the elements that stay in the front, and a min-heap of the negative values seen so far. For each `x`, add it to `s` and push it if negative. If `s` becomes negative, the front cannot keep everything: at least one element of the current prefix must move to the end. Move the most negative one - the heap minimum - by popping it and subtracting it from `s` (subtracting a negative raises `s`), counting one operation. Repeat until `s >= 0`.

```text
heap = empty min-heap
ans = 0
s = 0
for x in nums:
    s += x
    if x < 0:
        push x onto heap
    while s < 0:
        s -= pop minimum from heap
        ans += 1
return ans
```

When `s < 0`, the prefix sum at the last kept element is negative, so any valid arrangement must move at least one of those elements past this position - a move is necessary. Among the candidates, moving the minimum raises `s` by the largest amount, so it can never need more moves than moving any other element: if an optimal solution moves a less negative element while leaving a more negative one in place, swapping their roles leaves every prefix sum no smaller. By that exchange, the greedy's count is minimal. Elements moved to the end are safe there: the total sum is non-negative, and any suffix prefix equals the total minus the sum of still-unappended (negative) moved elements, which is at least the total.

## Complexity

- **Time:** `O(n log n)` - one heap push per negative element and at most one pop per move, with at most `n` moves.
- **Space:** `O(n)` for the heap.

## Edge cases

- All elements non-negative: the sum never dips, answer 0.
- A single huge negative followed by enough positives: it is moved once, answer 1.
- Total sum exactly 0: allowed - prefix sums may end at 0 - and the last prefix is 0.
- Many small negatives: the heap pops the most negative first, possibly several at one position.
- Duplicates: any copy works; the heap pops one of them.
- The array can be reordered arbitrarily by moves, so the exact placement of moved elements never affects the count.
