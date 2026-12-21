A binary string of length up to `10^5`; you may flip a prefix `[0..i]` for cost `i+1` or a suffix `[i..n-1]` for cost `n-i`, and want every character equal. Searching over strings or deciding on a target character is a trap - the target is irrelevant and the state space is exponential. The right unit of analysis is the boundary between adjacent characters.

## The key observation

Call position `i` (between `i-1` and `i`) a boundary. Flipping a prefix ending at `i-1` toggles the relative parity of the two sides of boundary `i` and of no other boundary; the same holds for a suffix starting at `i`. So one operation toggles exactly one boundary, and the string is uniform iff every boundary is "equal". A boundary where `s[i] != s[i-1]` must be toggled an odd number of times, an equal boundary an even number. The cheapest operation touching boundary `i` costs `min(i, n-i)`.

## Approach

Sum `min(i, n-i)` over every `i` from 1 to `n-1` where `s[i] != s[i-1]`. This is both a lower bound - each unequal boundary needs at least one odd toggle and no operation on it is cheaper than that minimum - and achievable: apply the cheapest operation once per unequal boundary. Each operation affects only its own boundary, so all boundaries end equal, which means all characters are equal.

```text
ans = 0
n = len(s)
for i in 1 .. n - 1:
    if s[i] != s[i - 1]:
        ans += min(i, n - i)
return ans
```

Each operation toggles exactly one boundary, so the parity of toggles at boundary `i` must equal whether `s[i] != s[i-1]` initially. Any solution therefore pays at least `min(i, n-i)` for each unequal boundary, which makes the formula a lower bound. Performing the cheaper operation at each unequal boundary realizes the bound and leaves every boundary equal, hence all characters equal. The sum is therefore exactly optimal.

## Complexity

- **Time:** $O(n)$ - one pass over the string.
- **Space:** $O(1)$.

## Edge cases

- Already uniform (`"0000"`, `"1"`): no unequal boundary, cost 0.
- `"0011"`: one boundary at `i = 2`, cost `min(2, 2) = 2`.
- Alternating `"010101"`: boundaries at 1 through 5, costs 1+2+3+2+1 = 9.
- A boundary near the middle is cheapest; near an end one side is short.
- Long runs only matter at their edges - equal adjacent pairs contribute nothing.
