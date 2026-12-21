Given two arrays of unique digits `nums1` and `nums2`, return the smallest integer that contains at least one digit from each array. Digits lie in `1..9` and each array holds at most nine of them, so every candidate is small and there is no leading-zero complication. The naive trap is to sort or merge the arrays, or to concatenate the minimum of each in a fixed order: `min(nums1) * 10 + min(nums2)` can exceed the reversed concatenation, and a digit shared by both arrays beats every two-digit number.

## Approach

- Start with `ans = 100`, a sentinel larger than any two-digit candidate.
- Enumerate every pair `(a, b)` with `a` drawn from `nums1` and `b` from `nums2`.
- If `a == b`, the one-digit number `a` already contains a digit from both arrays: `ans = min(ans, a)`.
- Otherwise both orders form valid two-digit numbers: `ans = min(ans, 10 * a + b, 10 * b + a)`.
- Return `ans`.

```text
ans = 100
for a in nums1:
    for b in nums2:
        if a == b:
            ans = min(ans, a)
        else:
            ans = min(ans, 10 * a + b, 10 * b + a)
return ans
```

Every valid number contains at least one digit from each array. Choose one occurrence from each: when they are the same digit `d`, the number is at least `d`, which the loop considers; when they differ, the number has at least two digits and the smallest number that can be made from that pair is `min(10a + b, 10b + a)`, also considered. Every valid number is therefore at least one candidate and every candidate is valid, so the minimum is exactly the answer. Because digits are at least `1`, no candidate has a leading zero, and a shared one-digit candidate is always smaller than any two-digit one.

## Complexity

- **Time:** `O(|nums1| * |nums2|)` - at most 81 pairs.
- **Space:** `O(1)` - one accumulator.

## Edge cases

- A digit appears in both arrays: the answer is the smallest such digit, a single digit.
- No shared digit: the answer is two digits, in whichever order is smaller.
- Both arrays have length 1: either the single shared digit or the smaller concatenation.
- Digits `8` and `9`: `89` is smaller than `98`, which the two-order check handles.
- No zero can occur, so no special leading-zero handling is needed.
