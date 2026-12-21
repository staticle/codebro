Each `'1'` in the binary string `s` scores the value beneath its final position, and an operation swaps a `'0'` with the `'1'` immediately to its right, so ones can only travel left while zeros travel right. With $n$ up to $10^5$ there are exponentially many swap sequences, so enumerating them is hopeless; the question is which value each `'1'` can end up collecting.

## The key observation

A `'1'` originally at index $i$ can only finish at some index $f \le i$, and ones cannot pass each other, so the reachable outcomes are exactly the assignments that give each `'1'` a distinct collected position no larger than its own start. Scanning left to right, when the $t$-th `'1'` is reached its available values are precisely the unclaimed values in the prefix `0..i`, and taking the largest available one is optimal by an exchange argument: if a larger available value $v$ were instead given to a later `'1'`, swapping $v$ and the earlier `'1'`'s pick changes nothing (later ones have larger prefixes, so $v$ remains reachable for them), and if $v$ is unclaimed altogether, swapping it in only increases the score.

## Approach

Sweep the array once, pushing every value onto a max-heap. Whenever `s[i] == '1'`, pop the heap maximum and add it to the answer: that `'1'` claims the best value among all positions at or before it that no earlier `'1'` has claimed.

```text
ans = 0
heap = empty max-heap
for i in 0 .. n-1:
    push nums[i] onto heap
    if s[i] == '1':
        ans += pop max from heap
return ans
```

The invariant is that after processing index $i$, the answer equals the best score achievable by the ones seen so far, and the heap holds exactly the values in positions $0..i$ not claimed by them. The heap is never empty when a `'1'` is processed because position $i$ was just pushed. Values are matched to ones only through the $\le$ constraint on positions, and the exchange argument above shows the greedy choice at each `'1'` never loses against any optimal assignment, so the accumulated total is the maximum score.

## Complexity

- **Time:** $O(n \log n)$ - one push per index plus one pop per `'1'`.
- **Space:** $O(n)$ for the heap in the worst case (all `'0'`s).

## Edge cases

- No `'1'` in `s`: the answer is 0 and the heap is never popped.
- All `'1'`s: no swaps are possible and the score is the sum of all values (each value is popped exactly when pushed at the frontier).
- Scores reach $10^5 \times 10^9 = 10^{14}$, so the accumulator must be 64-bit.
- Trailing `'1'`s claim from the whole prefix; leading `'0'`s simply donate values to later ones.
- Single-element input: the answer is `nums[0]` if `s == "1"`, else 0.