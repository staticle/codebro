Given the multiset of letters of `s` and a target of the same length `n <= 300`, return the lexicographically smallest arrangement of those letters that is strictly greater than the target, or the empty string if none exists. Generating all permutations is hopeless - there can be up to `300!` of them - and even stepping through them one `next_permutation` at a time is far too slow.

## The key observation

Any permutation strictly greater than the target matches the target on some prefix, then places a letter strictly greater than the target's letter at the first differing position. A longer matching prefix is always lexicographically smaller than any candidate that breaks earlier, so the best candidate uses the longest matchable prefix, then the smallest available larger letter, then the smallest possible tail.

## Approach

The reference solution builds that candidate directly from a letter counter:

1. Count the letters of `s`.
2. Greedily copy the target's letters into `ans` while they remain in stock; stop at the first letter the pool lacks. This is the longest matchable prefix.
3. Walk the position `i` from `len(ans)` down to `0`. At each `i < n`, try letters `c > target[i]` in alphabetical order; the first with stock is placed at `i`, and all remaining letters are appended sorted ascending - that is the smallest tail. Return immediately.
4. If no larger letter exists at `i`, give `ans[i-1]` back to the pool and continue: shortening the matched prefix by one is the only other way to exceed the target.
5. If the walk ends, return the empty string.

```text
cnt = counts of letters in s
ans = []
for c in target:
    if cnt[c] == 0: break
    cnt[c] -= 1
    ans.append(c)
for i in range(len(ans), -1, -1):
    if i < n:
        for c in 'a'..'z' with c > target[i] and cnt[c] > 0:
            cnt[c] -= 1
            return ans[:i] + c + sorted remaining letters
    if i > 0:
        cnt[ans[i-1]] += 1
return ''
```

Correctness rests on two facts. First, a candidate that matches the target on `L` characters and then exceeds it beats every candidate that breaks at some position `< L`, so scanning `i` downward and returning the first success finds the longest usable prefix. Second, among candidates sharing that prefix and break position, the smallest larger letter wins, and sorting the leftover letters ascending minimizes the tail; both are chosen greedily. Giving a letter back before shortening the prefix keeps the pool consistent with whatever prefix is actually in play, so the stock always matches `ans` plus the tail.

## Complexity

- **Time:** `O(n * 26)` - each of at most `n` backtracking steps tries 26 letters, and the final string build is `O(n)`.
- **Space:** `O(n + 26)` for the answer and the counter.

## Edge cases

- The target cannot be matched at all: the first loop stops immediately and the walk tries to place any letter `> target[0]`.
- The sorted-descending permutation equals the target and nothing exceeds it: return `""`.
- All letters equal: only one permutation exists; it works only if it is strictly greater than the target.
- Remainder tail: leftover letters must be sorted, not left in target order.
- `n = 1`: the single letter must exceed the target's letter.
