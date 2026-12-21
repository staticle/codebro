Two teams take points from consecutive pairs of a linked list: `(node 0, node 1)` compares an even-indexed value with an odd-indexed one, then `(node 2, node 3)`, and so on; the higher value in each pair scores for its team. The list has at most 100 nodes, so anything runs - the trap is over-engineering it, for example copying the list into an array or sorting, when one two-step walk is enough.

## The key observation

The pairs are fixed and disjoint: node `2i` is always compared with node `2i+1`. Each pair contributes exactly one point (or none on a tie), independently of every other pair, so the result is fully determined by one pass of tallies. Since even-indexed values are even and odd-indexed values are odd, a pair can never actually tie.

## Approach

- Walk `head` two nodes at a time: `a = head.val`, `b = head.next.val`.
- If `a < b` increment `odd`; if `a > b` increment `even`.
- Move `head = head.next.next` and repeat until null.
- Compare the tallies: the larger wins, equal means `"Tie"`.

```text
odd = 0, even = 0
while head != null:
    a = head.val
    b = head.next.val
    if a < b: odd += 1
    else if a > b: even += 1
    head = head.next.next
if odd > even: return "Odd"
if even > odd: return "Even"
return "Tie"
```

The loop invariant is that after processing `i` pairs, `odd` and `even` hold the points from the first `i` pairs, and the remaining suffix starts at a pair boundary. The list length is guaranteed even, so `head.next` is valid whenever `head` is not null and the walk ends exactly on a boundary; every pair is scored once and no pair twice. Comparing the final tallies therefore returns exactly the winner.

## Complexity

- **Time:** `O(n)` - each node is visited once.
- **Space:** `O(1)` - only two counters.

## Edge cases

- A single pair: `[2,1]` gives `"Even"`.
- Overall tie: `[4,5,2,1]` scores one pair each, returning `"Tie"`.
- All pairs won by one team: that team's name.
- Per-pair ties cannot happen under the parity constraints, but the code awards no point for them anyway.
- Even-length guarantee: no half pair is ever read.
