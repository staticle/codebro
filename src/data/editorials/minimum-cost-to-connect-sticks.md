We must join all sticks into one, paying `x + y` each time sticks of lengths `x` and `y` are joined, and minimize the total. The naive trap is to sort once and combine neighbours left to right - after a merge the new stick may be shorter than later originals, so a fixed order is wrong. The correct greedy is the Huffman rule: always combine the two shortest current sticks.

## Approach

- Put every stick in a min-heap.
- While more than one stick remains, pop the two smallest, form their sum `z`, add `z` to the total cost, and push `z` back.
- Return the total.

```text
heap = min-heap(sticks)
ans = 0
while heap.size() > 1:
    z = pop(heap) + pop(heap)
    ans += z
    push(heap, z)
return ans
```

Think of the merges as a binary tree whose leaves are the original sticks: each stick's length is paid once for every merge on the path from its leaf to the root, so the total cost is the weighted external path length. In an optimal tree the two smallest weights can be taken as sibling leaves at maximum depth - swapping a smallest weight into a deepest leaf never increases the cost, since its depth only decreases, and the second smallest can then be placed next to it. Merging them into their sum is therefore a safe first step, and the same argument applies recursively to the smaller instance. The heap performs exactly this greedy choice at every step, so the final cost is optimal.

## Complexity

- **Time:** $O(n \log n)$ - $n-1$ merges, each with a constant number of heap operations.
- **Space:** $O(n)$ for the heap.

## Edge cases

- One stick: the loop never runs and 0 is returned.
- Two sticks: the answer is their sum.
- Equal lengths: any pair can be merged, and the heap handles it.
- Very uneven lengths: the long stick is merged last and paid once, as Huffman requires.
- The total cost can approach the 32-bit limit at the stated constraints, so a wide accumulator (or a language with unbounded integers) is safest.
