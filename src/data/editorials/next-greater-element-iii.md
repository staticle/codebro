Given a positive integer `n`, return the smallest integer greater than `n` that uses exactly the same digits, or `-1` if none exists; a valid answer that does not fit in a 32-bit signed integer also becomes `-1`. Since `n <= 2^31 - 1`, it has at most ten digits. The naive trap is generating all digit permutations and taking the smallest one above `n`: ten digits already allow more than three million arrangements, and duplicates and overflow add bookkeeping. The right frame is lexicographic - treat the digits as a sequence and compute its immediate next permutation.

## Approach

1. Turn `n` into its digit array.
2. Scan from the right for the first position `i` with `cs[i] < cs[i+1]`. If none exists the digits are non-increasing, which is already the largest arrangement, so return `-1`.
3. Scan from the right for the first `j` with `cs[j] > cs[i]`. Because the suffix is non-increasing, this rightmost larger digit is the smallest digit greater than the pivot.
4. Swap `cs[i]` and `cs[j]`.
5. Reverse the suffix `cs[i+1:]`, turning the largest arrangement of those digits into the smallest.
6. Parse the result as a 64-bit integer and return `-1` if it exceeds `2^31 - 1`, otherwise the value.

```text
nextGreaterElement(n):
    cs = digits(n)
    i = length(cs) - 2
    while i >= 0 and cs[i] >= cs[i+1]:
        i -= 1
    if i < 0:
        return -1
    j = length(cs) - 1
    while cs[i] >= cs[j]:
        j -= 1
    swap(cs[i], cs[j])
    reverse(cs[i+1:])
    ans = parse(cs)
    return -1 if ans > 2^31 - 1 else ans
```

Invariant: the suffix after `i` is non-increasing, so its descending order is the largest arrangement of those digits, and no arrangement keeping the prefix `0..i` unchanged can be larger. To beat `n` we must increase at some position at most `i`; choosing the rightmost increaseable position changes the most significant digit as little as possible. Swapping in the smallest larger digit (the rightmost one in the non-increasing suffix) minimally raises the prefix, and reversing the suffix minimizes the remainder. This is exactly the next lexicographic permutation, hence the smallest same-digit integer above `n`. If no pivot exists, every arrangement is at most `n`. The final range check enforces the 32-bit note.

## Complexity

- **Time:** `O(d)` - one scan for the pivot, one for the successor, one swap and one reversal, where `d <= 10` is the digit count.
- **Space:** `O(d)` for the digit buffer.

## Edge cases

- `n = 21`: no pivot, so `-1`.
- `n = 12`: pivot at the first digit, giving `21`.
- Single digit: no pivot, so `-1`.
- Repeated digits such as `111`: strict inequalities skip equals, so no pivot and `-1`.
- Overflow: `n = 1999999999` yields `9199999999`, which exceeds `2^31 - 1`, so `-1`.
- Trailing zeros: `120` becomes `201`; the first digit only grows, so no leading zero can appear.
