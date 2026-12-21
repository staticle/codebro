Each child has a minimum acceptable cookie size, each cookie has a size, a child gets at most one cookie, and we maximize content children. The naive trap is matching in input order or giving the biggest cookie to the greediest child: either can waste a large cookie on an easy child or a small one on a hard child. Sorting both lists and matching the smallest sufficient cookie to the least greedy child is the standard exchange greedy.

## Approach

- Sort `g` (greed factors) and `s` (cookie sizes) ascending.
- Keep a cookie pointer `j = 0`.
- Walk the children in increasing greed. For each, skip cookies smaller than its greed factor - such a cookie cannot satisfy this child or any greedier later one.
- If no cookies remain, return the number of children already satisfied.
- Otherwise assign `s[j]` to this child and advance `j`.
- If the loop finishes, every child was satisfied, so return `len(g)`.

```text
sort g ascending; sort s ascending
j = 0
for i, need in enumerate(g):
    while j < len(s) and s[j] < need:
        j += 1
    if j == len(s):
        return i
    j += 1
return len(g)
```

An exchange argument justifies the choices. A cookie too small for the least greedy unsatisfied child is too small for everyone, so discarding it is safe. When the smallest remaining cookie `c` does fit that child, some optimal solution can be adjusted to use it: if the child is unmatched while a later (greedier) child holds `c`, move `c` to the former - the count is unchanged. If the child holds a different cookie `c' >= c`, swapping `c` and `c'` keeps the child content, and whoever held `c` was satisfied by it, so `c'` satisfies them too. Thus each greedy decision extends to an optimal solution, and induction gives the maximum.

## Complexity

- **Time:** `O(m log m + n log n)` for the two sorts; the matching walk is linear.
- **Space:** `O(1)` extra beyond the sorting implementation.

## Edge cases

- No cookies (`s` empty): returns `0`.
- One cookie and many children: matches at most one child.
- Exact equality counts: a cookie of exactly the greed factor satisfies the child (`>=`, not `>`).
- All cookies too small: the pointer drains and the first child index is returned.
- More cookies than children: returns `len(g)`.
- Large values near `2^31 - 1` are only compared, never added, so no overflow.
