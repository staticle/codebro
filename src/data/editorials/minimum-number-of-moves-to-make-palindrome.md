Only adjacent swaps are allowed; find the minimum number of them that turns `s` into some palindrome. Length reaches 2000, so an $O(n^2)$ greedy is comfortable while a DP over all string states is hopeless. The naive traps are moving the left character instead of its partner, or forgetting the odd-length case where one character has no partner and must drift to the middle.

## The key observation

The leftmost unresolved character must be paired with some equal character on the right. Pairing it with the rightmost equal character and bubbling that character to the right end fixes the outermost pair with the fewest swaps. If the leftmost character has no equal in the remaining substring, it is the odd center character: it must end up in the middle, which costs `n // 2 - i` shifts as the surrounding pairs get fixed.

## Approach

Keep pointers $i$ and $j$ around the unresolved substring. Scan $k$ from $j$ down to $i+1$ for `cs[k] == cs[i]`. If found, swap it rightward until it sits at $j$, adding one per swap, then shrink with `j -= 1`. If not found, add `n // 2 - i` for the center character and just advance $i$. Either way $i$ advances, so exactly $\lfloor n/2 \rfloor$ iterations run.

```text
cs = list(s)
ans = 0
i, j = 0, n - 1
while i < j:
    k = j
    while k > i and cs[k] != cs[i]:
        k -= 1
    if k == i:                     # no partner: odd center character
        ans += n // 2 - i
    else:
        while k < j:               # bubble the partner to the right end
            swap cs[k], cs[k + 1]
            ans += 1
            k += 1
        j -= 1
    i += 1
return ans
```

Correctness: invariant - before each iteration, `cs[i..j]` is the unresolved middle, the characters outside it are already mirrored, and `ans` is the minimum cost for that fixed part. Pairing `cs[i]` with the rightmost equal character is optimal by an exchange argument: in any palindrome, `cs[i]`'s partner occupies a mirrored position, and moving the rightmost occurrence to $j$ crosses no more characters than moving any other occurrence. If no partner exists, the character is the unique odd-center one, and its distance to the middle is exactly the number of later pair fixings that will shift it. Induction over the iterations gives the minimum total.

## Complexity

- **Time:** $O(n^2)$ - both the scan and the bubbling are $O(n)$ per iteration.
- **Space:** $O(n)$ - the mutable character list.

## Edge cases

- Already a palindrome: every partner is found at `k == j`, no swaps, answer 0.
- `"aabb"`: answer 2.
- `"letelt"`: answer 2.
- `"abb"`: the lone `a` takes the no-partner branch, answer 1.
- Single character: the loop never runs, answer 0.
- All characters equal: each partner is at $j$, zero swaps.
- Odd length with exactly one odd-count character (guaranteed convertible): that character is the one that takes the center branch.
