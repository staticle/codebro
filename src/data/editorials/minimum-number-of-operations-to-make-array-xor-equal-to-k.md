Every operation flips one bit of one array element. What matters is not which element is touched but the bitwise XOR of the whole array, because flipping a bit in any element flips exactly that bit of the total XOR. So the array collapses to a single number $X = nums[0] \oplus \cdots \oplus nums[n-1]$, and the problem becomes: how many bit flips turn $X$ into $k$? The naive trap is to simulate flips or to look for the element to change; the aggregate view makes the answer immediate.

## Approach

Compute $X \oplus k$: a bit is set exactly where $X$ and $k$ differ. Each operation can fix one such bit by flipping it in any element, including a leading zero bit as the statement allows, so the minimum number of operations is the popcount of $X \oplus k$. The reference folds `k ^= x` over `nums` and returns the popcount of the result - `Integer.bitCount`, `__builtin_popcount`, or the handwritten 32-bit `bitCount` in TypeScript.

```text
x = k
for v in nums: x ^= v
return popcount(x)
```

Let $D = X \oplus k$. Every operation changes $X$ in exactly one bit, so after $m$ operations at most $m$ bits have been flipped an odd number of times; all bits of $D$ must be among them, giving $m \ge \text{popcount}(D)$. Conversely, flipping each bit of $D$ once - one operation per bit, on any element - changes $X$ to $X \oplus D = k$, so the bound is attained. Order and choice of element do not matter.

## Complexity

- **Time:** $O(n)$ - one XOR pass, then a constant-time popcount.
- **Space:** $O(1)$.

## Edge cases

- Already equal ($X = k$): $D = 0$, answer 0.
- $k = 0$: the answer is the popcount of $X$.
- A single element: the answer is `popcount(nums[0] ^ k)`.
- $nums[i], k \le 10^6 < 2^{20}$, so about 20 bits matter; the TypeScript bit trick still works because all values fit in 32-bit signed integers.
- Multiple elements share a set bit: flipping it in one of them is enough - applying two flips to the same bit cancels and is never optimal.
