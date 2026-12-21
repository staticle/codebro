We may perform at most `k` adjacent swaps on the digits of a huge decimal string and want the lexicographically smallest result. With `n` up to `3 * 10^4` and `k` up to `10^9`, simulating swaps or enumerating swap sequences is hopeless - one swap moves a digit by one place, but a digit can also travel across the whole string. The right view is constructive: build the answer left to right, always pulling forward the smallest digit we can still afford to move.

## The key observation

Moving a digit from its original position `j` to the front of the remaining sequence costs exactly the number of not-yet-moved digits before it: each of them must be crossed once by an adjacent swap, and crossing them is sufficient. Since results are compared lexicographically, a smaller digit at the current position beats any improvement in the suffix, so greedily choosing the smallest affordable digit is optimal.

## Approach

- For each digit `0..9`, keep a queue of its original positions (1-based, increasing).
- Keep a binary indexed tree over positions marking which digits have already been moved.
- For output position `i = 1..n`:
  - Try digits `v = 0..9` in order. Let `j` be the front of `v`'s queue.
  - The number of unmoved digits before `j` is `(j - 1) - query(j)`, which is the swap cost. The reference writes it as `query(n) - query(j) + j - i`, the same value because `query(n) = i - 1` digits have been moved.
  - If the cost is at most `k`, take it: subtract the cost from `k`, pop the queue, append `v`, mark `j` as moved, and stop trying digits.
- Join the appended digits.

```text
pos[d] = queue of original positions of digit d, increasing
bit = zeroed over 1..n
ans = []
for i in 1..n:
    for v in 0..9:
        if pos[v] empty: continue
        j = pos[v].front()
        cost = (j - 1) - bit.query(j)
        if cost <= k:
            k -= cost
            pos[v].pop()
            ans.push(v)
            bit.update(j, 1)
            break
return join(ans)
```

For a digit `v`, its earliest unmoved occurrence is the cheapest one to bring forward, since the cost grows with `j`. If even that cost exceeds `k`, no occurrence of `v` can be placed here, and every smaller digit was already rejected, so the greedy digit is the smallest one any valid sequence can put at position `i`. Choosing it spends the minimum swaps among occurrences of that digit, leaving the largest budget for the suffix, and leaving the remaining order untouched is always possible, so the choice never makes the rest infeasible. There is always an affordable digit - the first unmoved position costs zero - so every slot is filled. By induction each prefix is lexicographically minimal, hence the whole result is.

## Complexity

- **Time:** `O(10 * n log n)` - ten queue checks per slot, each with a tree query, plus one update.
- **Space:** `O(n)` for the queues and the tree.

## Edge cases

- `k` larger than the inversion count: the digits end up fully sorted.
- `k = 0`: the first unmoved digit costs zero, so the string is unchanged.
- Leading zeros are allowed in the output, as in `"100"` with `k = 1` giving `"010"`.
- Repeated digits: the queues keep occurrences in order, so equal digits are consumed left to right.
- `k` up to `10^9`: the remaining budget needs 64 bits in fixed-width languages.
- A single digit is emitted immediately at cost zero.
