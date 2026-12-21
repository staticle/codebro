A positive integer is a base-10 component if it equals a single digit from `1` to `9` times a power of `10` - things like `500`, `30`, and `7`. Given `n <= 10^9`, express `n` as a sum of as few such components as possible and return them in descending order. The tempting trap is to search over decompositions, wondering whether a digit could be split across components (say `537 = 400 + 100 + 30 + 7`) to save count. It cannot: each decimal digit needs its own component, and the greedy digit strip is already optimal.

## Approach

- Peel digits off `n` from the least significant side with `divmod(n, 10)`, keeping track of the current power `p = 1, 10, 100, ...`.
- If the peeled digit `v` is nonzero, it must be represented by exactly the component `v * p`; append it.
- A zero digit contributes no component, since a component's digit is at least `1`.
- Components are collected least-significant first; reverse the list for the required descending order.

```text
ans = []
p = 1
while n > 0:
    n, v = divmod(n, 10)
    if v:
        ans.append(p * v)
    p *= 10
reverse(ans)
return ans
```

The invariant is that after each iteration, `ans` holds exactly the nonzero components for all decimal positions below `p`, each of the form digit times power with digit in `1..9`, and their sum equals the stripped-off part of `n`. For the current least significant digit `v`, any valid decomposition needs its position-`10^0` components to sum to a positive multiple of `10` congruent to `v` modulo `10`; with `v > 0` a single component `v` is the cheapest way, and with `v = 0` no component at that position is cheapest, since any positive sum there costs at least two components. The same argument applies one position up, so the digit-wise choice is minimal at every level, and the decomposition produced is both legal and minimal.

## Complexity

- **Time:** `O(log n)` - one division per decimal digit.
- **Space:** `O(log n)` for the output list.

## Edge cases

- `n < 10`: a single component equal to `n`.
- Powers of ten like `100`: one component, zeros in between contribute nothing (example `102` gives `[100, 2]`).
- Interior zeros are skipped entirely; no component of value `0` is ever emitted.
- `n = 10^9` fits comfortably in a 32-bit signed integer, but the intermediate `p * v` argument is best kept in a wider type in fixed-width languages.