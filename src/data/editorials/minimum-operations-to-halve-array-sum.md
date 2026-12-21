You are given an array of positive integers and one operation: pick any element and replace it by exactly half. The goal is to reduce the total sum by at least half of the original sum using as few operations as possible. With $n \le 10^5$ and values up to $10^7$, there can be far more operations than elements, because an element may be halved repeatedly. The naive traps are halving elements in input order, or halving each element once and stopping: a halved value can still be the largest number left, and picking a small element wastes an operation while a large one would have removed more sum.

## The key observation

An operation on a value $v$ removes exactly $v/2$ from the total. After it is halved, the same element offers only $v/4$ next time, so its marginal gains form a decreasing sequence. To maximize the reduction after $t$ operations, always take the current largest marginal gain, which is simply the largest current value.

## Approach

Keep a max-heap of the current values and `target = sum(nums) / 2`. Repeatedly pop the maximum `x`, halve it, add the removed half to `reduced`, push the halved value back, and count the operation. Stop as soon as `reduced >= target` and return the count. The reference implementations use a priority queue with floating point (the Rust one scales values by $2^{20}$ to keep exact integers), which is the same algorithm.

```text
heap = max-heap(nums)
target = sum(nums) / 2
reduced = 0
ops = 0
while reduced < target:
    x = pop_max(heap) / 2
    reduced += x
    push(heap, x)
    ops += 1
return ops
```

Consider the multiset of all potential gains $\{v/2, v/4, v/8, \dots\}$ over every element and every future halving. Within one element the gains decrease, so its largest remaining gain is always its current value; the greedy step therefore takes the globally largest remaining gain. By induction, after $t$ steps the greedy total is the sum of the $t$ largest gains, which no other sequence of $t$ operations can beat. Hence the first moment the running total reaches the target uses the minimum number of operations. The loop terminates because halving drives values toward zero while the target is finite.

## Complexity

- **Time:** $O(n \log n + k \log n)$ for $k$ operations - one heap pop and push per operation.
- **Space:** $O(n)$ for the heap.

## Edge cases

- `nums = [1]`: one halving removes $0.5 \ge 0.5$, so the answer is 1.
- Odd total sum: the target is a half-integer, and `reduced < target` still stops exactly when the reduction is at least half.
- All elements equal: the heap rotates through them, halving whichever is currently largest.
- A value halved many times: it still competes on equal footing in the heap.
- Large `nums[i]`: each halving shrinks a value geometrically, so the operation count stays modest.
- Floating point: comparisons are against a target derived from the same values; the Rust solution avoids rounding by working in scaled integers.
