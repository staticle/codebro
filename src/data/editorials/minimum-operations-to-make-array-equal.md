You are given the array of the first $n$ odd numbers, `arr[i] = 2*i + 1`, and one operation moves a single unit from one element to another. Return the minimum number of operations that makes every element equal.

The operation preserves the total sum, so the only possible target is the mean, and the mean is forced: the first $n$ odd numbers sum to $n^2$, hence the target is $n$. A naive trap is to simulate: repeatedly pick a high element and a low one and move units until they meet. That usually gets the right number but hides why, and it is easy to move units between the wrong pair or to aim at a target that is not the mean. The reference solution just adds up the excess of the lower half.

## The key observation

Pair the elements from the outside in: `arr[i]` with `arr[n-1-i]`. Their average is $n$, because $(2i+1) + (2(n-1-i)+1) = 2n$. Every pair must exchange exactly $n - (2i+1)$ units, and that is the excess of the smaller element over the target. Only the lower half needs to be considered, since each pair is counted once.

## Approach

1. Loop `i` from `0` while `i < n >> 1` (the lower half; for odd `n` the middle element is already `n`).
2. Add `n - (2*i + 1)` to the answer.

```text
ans = 0
for i in 0 .. (n >> 1) - 1:
    ans += n - (2*i + 1)
return ans
```

The shift `i << 1 | 1` in the reference is just `2*i + 1`.

Every operation changes exactly one element by one unit, so the total number of operations is the total amount of unit moves. The lower half has deficit $\sum_{i<n/2} (n - (2i+1))$ below the target, and the upper half has exactly the same surplus, so at least that many units must move. Moving each surplus unit from `arr[n-1-i]` to `arr[i]` achieves it with exactly one operation per unit, so the bound is tight. Note that the target `n` need not even be an element of the array when `n` is even; that is fine, since the operation moves units between arbitrary indices.

## Complexity

- **Time:** $O(n)$ - one iteration per pair, so at most $n/2$ iterations.
- **Space:** $O(1)$ - a single accumulator.

## Edge cases

- `n = 1`: the loop body never runs and the answer is 0, since the array `[1]` is already equal.
- `n = 2`: `[1, 3]` needs one operation to become `[2, 2]`.
- Even `n`: the target is not an element of the array, but the sum of excesses is still exact.
- `n = 10^4`: the answer is 25,000,000, comfortably inside a 32-bit signed integer.
