The score of a subarray is its minimum value times its length, and a subarray is *good* when it covers index `k`. With up to $10^5$ elements, checking every subarray that contains `k` is $O(n^2)$ and far too slow. Rather than expand two pointers from `k`, the reference computes, for every position, the widest subarray in which that position's value is the minimum, using monotonic stacks, and keeps the widest span that contains `k`.

## The key observation

Fix position $i$ with value $v$. Let `left[i]` be the nearest index to the left with a value strictly smaller than $v$, and `right[i]` the nearest index to the right with a value at most $v$. Every element strictly between the boundaries is at least $v$, and the boundaries are the first elements that fail that, so the subarray `(left[i]+1, right[i]-1)` is the widest one whose minimum is $v$. Widening never lowers the score once the minimum is fixed, so for that minimum this span is the best possible. It is a valid candidate only when it contains `k`.

The asymmetry - strictly smaller on the left, at most on the right - is deliberate: equal values stop the right scan but not the left one, so each occurrence of a repeated value gets the span where it is the rightmost minimum, and no span is claimed twice.

## Approach

1. Scan left to right with a stack of strictly smaller values: pop while the top is $\ge v$, set `left[i]` to the new top (or `-1`), and push `i`.
2. Scan right to left with a stack that pops while the top is $> v$: set `right[i]` to the top (or `n`), and push `i`.
3. For each `i`, when `left[i] < k < right[i]`, update the answer with `nums[i] * (right[i] - left[i] - 1)`.

```text
left = [-1] * n, right = [n] * n, stk = []
for i in 0 .. n-1:
    while stk not empty and nums[stk.top] >= nums[i]: stk.pop
    left[i] = stk.top if stk else -1
    stk.push(i)
stk = []
for i in n-1 .. 0:
    while stk not empty and nums[stk.top] > nums[i]: stk.pop
    right[i] = stk.top if stk else n
    stk.push(i)
ans = 0
for i in 0 .. n-1:
    if left[i] < k < right[i]:
        ans = max(ans, nums[i] * (right[i] - left[i] - 1))
return ans
```

Every candidate counted in step 3 is the score of a good subarray, so the true maximum is at least the largest candidate. Conversely, take any good subarray $S$ and let $i$ be the rightmost position of its minimum $v$. Nothing in $S$ is smaller than $v$, so `left[i]` lies before $S$; everything right of $i$ inside $S$ is larger than $v$, so `right[i]` lies after $S$. Since $k \in S$, the span of $i$ contains `k`, and its candidate score is at least the score of $S$, so no good subarray is missed.

## Complexity

- **Time:** $O(n)$ - each index is pushed and popped at most once per pass, plus one scan.
- **Space:** $O(n)$ - the two boundary arrays and the stack.

## Edge cases

- `k = 0` or `k = n - 1`: only spans that reach the corresponding array edge qualify.
- One element: `left = -1`, `right = 1`, so the answer is that element.
- All values equal: spans end at the next index, and the widest one still contains `k`.
- Duplicate minima: the asymmetric pop conditions leave exactly one occurrence responsible for each span.
