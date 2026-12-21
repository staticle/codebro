Given two equal-length strings `a` and `b`, we may split both at the same index $k$ and ask whether `a[:k] + b[k:]` or `b[:k] + a[k:]` is a palindrome. With length up to $10^5$, testing every split and every candidate independently is $O(n^2)$ and far too slow. The important constraint is that outside the middle, the candidate's left half comes from one string and its right half from the other, so the outer characters can be matched greedily from both ends; only the leftover middle needs a palindrome check.

## Approach

- Run a helper `check(a, b)` that tries to build a palindrome whose left side is `a` and right side is `b`.
- Use two pointers `i = 0` and `j = n - 1`. While `i < j` and `a[i] == b[j]`, move inward. These matched pairs form the symmetric outer shell of `a[:i] + b[i:]`.
- When the pointers stop matching (or cross), the outer shell is fixed and cannot be extended. The only remaining hope is that the middle is a palindrome, and the split controls where the middle comes from: splitting at `i` leaves `b[i..j]` in the middle, while splitting at `j + 1` leaves `a[i..j]`.
- So return true if `i >= j`, or if `a[i..j]` is a palindrome, or if `b[i..j]` is a palindrome.
- Call `check(a, b)` and `check(b, a)`, since either concatenation order is allowed, and return the disjunction.

```text
check(a, b):
    i = 0
    j = len(b) - 1
    while i < j and a[i] == b[j]:
        i += 1
        j -= 1
    return i >= j
        or isPalindrome(a, i, j)
        or isPalindrome(b, i, j)

answer = check(a, b) or check(b, a)
```

The invariant of the loop is that `a[0..i-1]` equals `b[j+1..n-1]` reversed, so the shell around the middle is already symmetric. Once `a[i] != b[j]`, a split with `i < k < j + 1` would put `a[i]` on the left of the candidate and `b[j]` on its right, an immediate mismatch; so only `k <= i`, where the middle is `b[i..j]`, or `k >= j + 1`, where the middle is `a[i..j]`, can still succeed - and that middle must itself be a palindrome. Thus the three conditions are exhaustive. If the pointers cross, the middle has length at most one and is automatically a palindrome. Trying both orderings covers both allowed concatenations, and each helper scans outward characters once plus at most two middle substrings, so the whole check is linear.

## Complexity

- **Time:** $O(n)$ - each helper advances the pointers monotonically, and the palindrome checks scan within the remaining middle at most twice.
- **Space:** $O(1)$ - only indices are stored; the reference slices substrings for the palindrome test, which costs $O(n)$ transiently in Python, but no auxiliary structure grows with input.

## Edge cases

- Length one: the pointers cross immediately, so the answer is true.
- One string is already a palindrome: choose the empty prefix or suffix and the answer is true.
- Mismatch at the very first pair: only the middle checks decide, which correctly covers splits at both extremes.
- Empty prefix and empty suffix are both legal splits, so splits at index `0` and `n` must be considered - they are, through `i = 0` and `j + 1 = n`.
- Repeated characters everywhere: the loop consumes them and the trivial middle returns true.
