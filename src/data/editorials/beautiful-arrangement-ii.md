We must permute the integers `1..n` so that the sequence of absolute differences between neighbours contains exactly `k` distinct values. With `n` up to $10^4$, the construction has to be linear: testing permutations, or even searching over difference sets, is hopeless. The naive trap is treating this as a search problem - any valid arrangement is accepted, and there is a direct two-pointer construction.

## Approach

Use two pointers `l = 1` and `r = n`, and build the answer in two phases.

For the first `k` positions, alternate taking the smallest and largest unused value: position 0 takes `l++`, position 1 takes `r--`, position 2 takes `l++`, and so on. Consecutive differences in this prefix are $n-1, n-2, \dots, n-k+1$: exactly `k - 1` distinct values, because each step jumps between the two ends of the remaining interval.

The remaining `n - k` values then form one contiguous block `[l, r]`. Append them monotonically - descending with `r--` when `k` is even, ascending with `l++` when `k` is odd. Every further difference is 1, including the transition from the prefix into the block.

Since `k < n`, we have $n-k+1 \ge 2$, so 1 is not among the alternating differences. The total number of distinct differences is `(k - 1) + 1 = k`. When `k = 1` the prefix is a single value and the whole array is monotone, so the only difference is 1.

```text
l = 1, r = n
for i in 0 .. k-1:
    if i is even: answer[i] = l; l += 1
    else:         answer[i] = r; r -= 1
for i in k .. n-1:
    if k is even: answer[i] = r; r -= 1
    else:         answer[i] = l; l += 1
return answer
```

The two pointers always split the unused values into a contiguous interval `[l, r]`, so each value is emitted exactly once and the result is a permutation of `1..n`. The prefix produces the differences $n-1$ down to $n-k+1$, all distinct and all at least 2. The suffix is monotone within a contiguous block, so it produces only 1s. Hence exactly `k` distinct differences appear, which is the requirement, and any valid answer is accepted.

## Complexity

- **Time:** `O(n)` - one pass over the positions, with constant work each.
- **Space:** `O(1)` auxiliary (the returned array is `O(n)`).

## Edge cases

- `k = 1`: the array is monotone and has one distinct difference.
- `k = n - 1`: the prefix alternates over almost the whole array; the last value completes the block.
- `n = 2, k = 1`: returns `[1, 2]`.
- Values are distinct, so a difference of 0 never appears.
- `n` up to $10^4$: only a linear construction is fast enough.
