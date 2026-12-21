We must build the longest string using at most `a`, `b`, `c` copies of each letter with no three equal letters in a row. The number of orderings is enormous, so the naive trap is backtracking over permutations. Two subtler traps: always emitting the most frequent letter even when it would create a triple, and forgetting to stop when the only letter left is blocked. The right greedy is "most frequent first, unless that is illegal, then the next most frequent" - implemented with a max-heap so the choice is always the current maximum.

## Approach

Keep a max-heap of `(remaining count, letter)`:

- Pop the most frequent letter `cur`.
- If the last two characters of the answer are both `cur`, appending it is illegal: if the heap is now empty, stop; otherwise pop the next letter, append it, decrement it, and push it back if copies remain, then push `cur` back untouched.
- Otherwise append `cur`, decrement it, and push it back if copies remain.

```text
heap = [(a,'a'), (b,'b'), (c,'c')] with zero counts omitted, max-heap by count
ans = ""
while heap not empty:
    cur = pop max
    if ans ends with cur.letter twice:
        if heap empty: break
        nxt = pop max
        ans += nxt.letter
        if --nxt.count > 0: push nxt
        push cur
    else:
        ans += cur.letter
        if --cur.count > 0: push cur
return ans
```

Invariant: `ans` is happy, uses no letter more than its allowance, and the heap holds exactly the remaining counts - every append decrements precisely the letter appended, and nothing is lost. So the output is always valid.

When the loop breaks, the popped letter was blocked (the answer ends with two copies) and no other letter remained, so there is literally no legal next character: the only remaining letter would create a triple. The greedy therefore cannot be extended at all at that point.

For maximality, the standard exchange argument: let `X` be the most frequent legal letter. If a longest continuation starts with `Y != X`, rewrite it so that `X` comes first - `X` is at least as abundant as `Y`, so spending it now cannot exhaust a resource that `Y` would have preserved; the only constraint is on the last two characters, and moving a copy of the densest letter earlier only makes the rest easier to arrange. Repeating the exchange aligns any optimal string with the greedy prefix. A letter can contribute at most two copies per run, and runs need separators, so the greedy's packing of the most frequent letter into pairs separated by single other letters is the densest possible; it stops only when no separator is left. Hence no valid string is longer.

## Complexity

- **Time:** `O(n log 3)` for `n = a + b + c` characters - the heap never holds more than three entries, so each operation is constant time.
- **Space:** `O(n)` for the answer plus `O(1)` heap and counters.

## Edge cases

- Only one letter, e.g. `a = 5, b = c = 0`: returns at most two copies, `"aa"`.
- One letter dominates: `a = 7, b = 1, c = 0` gives `"aabaa"` - the dominant letter is used in pairs around the single separator.
- A letter with zero count is never pushed, so it can never appear.
- Several longest answers: any is accepted, and the heap order decides which one comes out.
- `a + b + c > 0` is guaranteed, so the result is never empty.
