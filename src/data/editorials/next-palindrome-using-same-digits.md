Given a numeric string that is already a palindrome, rearrange its digits into the smallest palindrome strictly larger than it. If none exists, return the empty string. The string can have $10^5$ digits, so numeric comparison or converting to an integer is out of the question.

The naive traps are generating all permutations and filtering palindromes (exponential), or taking the next permutation of the whole string and checking whether it is a palindrome (usually it is not, and the next palindromic permutation may be far away).

## The key observation

A palindrome is determined by its first half: the second half is the mirror, and for odd length the middle digit is fixed. Two palindromes of the same length compare lexicographically exactly as their first halves do, because the first difference, if any, lies in the first half. So the problem reduces to finding the next lexicographic permutation of the first half, then mirroring it.

## Approach

Let `h = n // 2` and consider only the first `h` characters (the middle character of an odd-length string stays put).

1. Apply the standard next-permutation algorithm to that half: find the rightmost index `i` with `half[i] < half[i+1]` (the pivot). If none exists the half is non-increasing, so it is the largest arrangement and the answer is `""`.
2. Find the rightmost `j` in the suffix with `half[j] > half[i]`, swap `i` and `j`, then reverse the suffix after `i` - this is the smallest arrangement larger than the current one.
3. Mirror the new half onto the second half: position `n-1-i` gets `half[i]`.
4. Return the string.

```text
nums = characters of num
h = n // 2
i = h - 2
while i >= 0 and nums[i] >= nums[i+1]: i -= 1
if i < 0: return ""
j = h - 1
while nums[j] <= nums[i]: j -= 1
swap nums[i], nums[j]
reverse nums[i+1 .. h-1]
for i in 0 .. h-1:
    nums[n-1-i] = nums[i]
return string(nums)
```

Every palindrome over the given multiset corresponds to a permutation of the first half (the middle digit is forced by the multiset), and mirroring preserves lexicographic order: the first position where two halves differ is also the first position where the mirrored palindromes differ. Standard next permutation returns the least permutation of the half strictly greater than the current one - it finds the longest non-increasing suffix, swaps the pivot with the smallest larger suffix element, and reverses the suffix to minimize it. Therefore the mirrored result is the least palindrome greater than `num`. If the half is already non-increasing, it is the maximum permutation, so no larger palindrome exists.

## Complexity

- **Time:** $O(n)$ - the next-permutation scan and reversal touch $O(n)$ characters, and the mirror touches $n/2$.
- **Space:** $O(n)$ for the mutable character array (the output itself).

## Edge cases

- A single character: the half is empty, there is no pivot, returns `""`.
- `"11"`: the half is `"1"`, no pivot, returns `""`.
- `"1221"`: half `"12"` becomes `"21"`, giving `"2112"`.
- `"32123"`: half `"32"` is non-increasing, returns `""`.
- Odd length: the middle digit is never moved or compared.
- Repeated digits: strict inequalities (`<` for the pivot, `>` for the swap candidate) handle equal elements correctly.
- Even and odd lengths share the same path; only `h` changes.
