Build a string of exactly $n$ lowercase letters whose numeric value - the sum of letter positions, `a = 1` through `z = 26` - equals $k$, with $n \le k \le 26n$, and make it lexicographically smallest. The naive trap is to build left to right, putting the largest possible letter at each position to burn off $k$: that produces a valid string but a lexicographically large one, because lexicographic comparison cares about the earliest position, not the total. The other trap is enumerating compositions of $k$ into $n$ parts bounded by 26.

## The key observation

Lexicographic order is decided by the first position where two strings differ, so we want every early character as small as possible - ideally `a` - and to push the required value as far right as possible, where it does the least harm. Starting from $n$ copies of `a` (value $n$), we have a surplus $d = k - n$ to distribute, and the rightmost positions can absorb at most 25 each by becoming `z`.

## Approach

1. Create an array of $n$ `'a'` characters and set $d = k - n$.
2. Start at the last index $i = n - 1$.
3. While $d > 25$: set position $i$ to `'z'`, subtract 25 from $d$, and move $i$ left.
4. Set position $i$ to the letter $d$ steps after `'a'` (so `'a'` when $d = 0$).
5. Join the array.

```text
ans = ['a'] * n
i = n - 1
d = k - n
while d > 25:
    ans[i] = 'z'
    d -= 25
    i -= 1
ans[i] = char('a' + d)
return join(ans)
```

The loop terminates with $i \ge 0$ because $d \le 25n$: after filling all positions to the right of the current one with `z`, at most 25 remains. The invariant is that positions $i+1 \ldots n-1$ hold `z`, positions before $i$ hold `a`, and $d$ is the surplus still owed by positions $0 \ldots i$, so the total value stays $n + 25\cdot(\text{number of } z) + d = k$. For minimality, suppose a lexicographically smaller valid string existed. At the first differing position: if it is after $i$, our character there is `z`, which cannot be smaller; if it is before $i$, ours is `a`, which cannot be smaller; if it is $i$, the other string uses a smaller letter and must make up the difference in the suffix - but our suffix is entirely `z`, already maximal, so it cannot reach $k$. Hence no smaller valid string exists.

## Complexity

- **Time:** $O(n)$ - each of the $n$ positions is written at most once, and the join is linear.
- **Space:** $O(n)$ for the character array and the returned string.

## Edge cases

- $k = n$: surplus 0, the answer is all `a`.
- $k = 26n$: every position becomes `z` (the last one via step 4 with $d = 25$).
- $n = 1$: the answer is the single letter of value $k$.
- $d = 25$: position $i$ becomes `z`, not one past it.
- $d = 0$: position $i$ stays `a`.
- Large $n$ up to $10^5$: the linear loop and join are fine, but repeated string concatenation would not be.
