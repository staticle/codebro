Two strings `s` and `t` must become anagrams of each other, and the only operation is appending any character to either string. Lengths reach $2 \cdot 10^5$, so the cost must come from the character multisets rather than from aligning the strings. The naive traps are treating it like edit distance (nothing can be deleted or replaced, only appended) or matching characters pairwise: order is irrelevant, since appending never removes a character, only adds one.

## The key observation

For each letter $c$, let $a$ be its count in `s` and $b$ its count in `t`. When the process ends both strings hold the same count $m \ge \max(a,b)$ of $c$, so at least $(m-a)+(m-b)$ appends of $c$ are unavoidable. Choosing $m=\max(a,b)$ meets that bound with exactly $|a-b|$ appends, so the total minimum is $\sum_c |a-b|$: append `s`'s surplus to `t` and `t`'s surplus to `s`.

## Approach

Maintain a single 26-slot difference array. Add one for every character of `s`, subtract one for every character of `t`. A positive entry means `t` is short that many copies, a negative entry means `s` is short, and the answer is the sum of absolute values. There is no need to sort or to compute an intersection - the difference array already encodes both surpluses.

```text
cnt = [0] * 26
for c in s:
    cnt[c - 'a'] += 1
for c in t:
    cnt[c - 'a'] -= 1
ans = 0
for v in cnt:
    ans += abs(v)
return ans
```

Invariant: after both loops `cnt[c]` equals the count of $c$ in `s` minus its count in `t`, and the answer is the sum of those absolute differences. Each unit of positive difference can only be fixed by appending that character to `t`, each unit of negative difference only by appending to `s`, and appending exactly those characters makes both multisets equal. So the computed sum is both a lower bound and achievable.

## Complexity

- **Time:** $O(|s| + |t| + 26)$ - two linear scans plus a fixed alphabet pass.
- **Space:** $O(1)$ - a 26-element array, independent of input size.

## Edge cases

- Already anagrams, e.g. `"night"` and `"thing"`: every difference is zero, answer `0`.
- Different lengths: handled naturally; the longer string's extras show up as surplus.
- A character appearing only in `t`: its count is negative and contributes its full count.
- A character appearing only in `s`: its count is positive and contributes its full count.
- Both strings made of one repeated letter, e.g. `"aaa"` and `"a"`: answer `2`.
- The alphabet being lowercase only is what fixes the array at 26 slots; a general alphabet would need a hash map instead.
