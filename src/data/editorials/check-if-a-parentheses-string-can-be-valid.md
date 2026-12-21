You are given a string of parentheses and a lock mask: `locked[i] = '1'` fixes `s[i]`, while `'0'` lets you choose either bracket. Decide whether some choice makes the string a valid parentheses string. With `n` up to `10^5`, trying assignments is exponential. The naive one-pass greedy also fails: it commits to brackets before seeing what comes later. The reference solution instead checks two necessary bounds - one from each direction - which together are sufficient.

## The key observation

A valid string needs every prefix to have at least as many `'('` as `')'`, and every suffix to have at least as many `')'` as `'('`, ending with equal totals. For the prefix condition, the best case is to make every flexible position `'('`: if even that best case is exhausted by a locked `')'`, no assignment can work. Symmetrically, scanning right to left, the best case for the suffix condition treats every flexible position as `')'`. An odd length can never be valid.

## Approach

- Return `false` if `n` is odd.
- Forward pass with `x = 0`: for each index, if `s[i] == '('` or `locked[i] == '0'`, increment `x`; otherwise (a locked `')'`) decrement if `x > 0`, else return `false`.
- Backward pass with `x = 0`: if `s[i] == ')'` or `locked[i] == '0'`, increment; otherwise (a locked `'('`) decrement if `x > 0`, else return `false`.
- If both passes survive, return `true`.

```text
if n is odd: return false
x = 0
for i in 0..n-1:
    if s[i] == '(' or locked[i] == '0': x += 1
    else if x > 0: x -= 1
    else: return false
x = 0
for i in n-1..0:
    if s[i] == ')' or locked[i] == '0': x += 1
    else if x > 0: x -= 1
    else: return false
return true
```

The forward pass maintains the maximum possible balance of the prefix under any assignment, where flexible positions count as `'('`. It fails exactly when a locked `')'` appears with maximum balance zero - then every assignment has a negative prefix, which is fatal. The backward pass is the mirror image: the maximum possible number of closers in the suffix, counting flexible positions as `')'`; it fails when a locked `'('` has no possible closer to its right. Necessity is clear. Sufficiency for even `n`: with both bounds holding, one can match locked closers with earlier openers and locked openers with later closers, and the remaining flexible positions can be paired off - assign the first half of them `'('` and the rest `')'` - which yields a balanced valid string.

## Complexity

- **Time:** `O(n)` - two linear scans.
- **Space:** `O(1)` - one counter per pass.

## Edge cases

- Odd length: immediately `false`, e.g. the single-character example.
- All positions flexible: any even string works, odd does not.
- All positions locked: reduces to the ordinary validity check.
- A locked `')'` at index 0: forward pass fails.
- A locked `'('` at the last index: backward pass fails.
- Already valid strings pass both scans without changes.
