Given a string of digits, form the largest palindromic integer using any subset of the digits, reordered, with no leading zeros and at least one digit. The length reaches `10^5`, so permutation-based search is out. The traps are forgetting that a center digit can improve the result, using every digit and then being stuck with leading zeros, and returning something like `"00900"` instead of `"9"`.

## The key observation

A palindrome is determined by its left half and an optional center. To maximize the number, maximize the left half first: digit `d` can contribute `floor(count[d] / 2)` copies to that half, and the best ordering is descending, `9`s then `8`s and so on. After reserving the pairs, a digit has a leftover exactly when its count is odd, and the best center is the largest such digit. Unused leftovers are simply discarded.

## Approach

- Count the digits.
- Pick the center: scan `d` from 9 down to 0, and at the first odd count set the center to `d`, decrement it, then stop.
- Start with `ans = center` and for `d` from 0 to 9: build `half = str(d) * (count[d] // 2)` and set `ans = half + ans + half`.
- Strip leading and trailing zeros; if the result is empty return `"0"`.

```text
cnt = counts of digits in num
center = ""
for d = 9 down to 0:
    if cnt[d] is odd:
        center = str(d)
        cnt[d] -= 1
        break

ans = center
for d = 0 .. 9:
    half = str(d) * (cnt[d] // 2)
    ans = half + ans + half

return strip zeros from ans, or "0" if empty
```

The ascending loop wraps the current result each time, so digit 9 ends outermost: the left half starts with the 9s and ends with the 0s, and the right half mirrors it. Any palindrome has at most `floor(cnt[d]/2)` copies of `d` per half, so the constructed half uses the maximum possible multiset, and descending order is lexicographically maximal for that multiset. Choosing the center does not reduce the pair count - for odd `cnt[d]`, `floor((cnt[d]-1)/2) = floor(cnt[d]/2)` - so the half and center optimizations are independent, and the largest leftover digit gives the largest middle. Stripping zeros only removes leading zeros that are not part of the integer and keeps the palindrome; if nothing nonzero remains, `"0"` is the only valid answer.

## Complexity

- **Time:** `O(n)` - counting plus at most ten string constructions whose total length is `O(n)`.
- **Space:** `O(n)` for the output string.

## Edge cases

- `"00009"`: the half is all zeros, so stripping yields `"9"`.
- All zeros: `"0"`.
- One digit: that digit.
- Several odd counts: only the largest leftover becomes the center, the others are dropped.
- All counts even: an even-length palindrome with no center.
- A half made only of zeros with a center: return just the center.
- Digits are consumed only as many times as available; no digit needs to be used.
