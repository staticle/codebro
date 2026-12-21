You are given a positive integer `num` and may swap any two of its digits that have the same parity - both even or both odd - as many times as you like. Return the largest number the swaps can produce. `num` is at most 10^9, so there are at most ten digits; the naive trap is to search swap sequences, which is exponential, or to sort every digit descending, which is impossible whenever an odd digit would have to cross an even one: a swap only moves a digit between positions of its own parity class.

## The key observation

Swapping two even digits permutes the even digits among themselves, and likewise for odd digits. So the set of positions that originally held even digits stays even forever, and each parity class can be rearranged arbitrarily (adjacent same-parity swaps generate every permutation). The answer is therefore built left to right: at every position, place the largest still-unused digit of that position's original parity. The reference avoids sorting by keeping two pointers, `idx = [8, 9]` - the largest remaining even and odd digit - and dropping a pointer by two whenever its digit's count hits zero.

## Approach

Count the occurrences of each digit, then walk the original digits from most significant to least. For a digit `x`, look at parity `x & 1`: advance that parity's pointer while its count is zero, append the pointer's digit to the answer and decrement its count.

```text
cnt[d] = occurrences of digit d in num
idx = [8, 9]
ans = 0
for x in digits of num:
    p = x & 1
    while cnt[idx[p]] == 0:
        idx[p] -= 2
    ans = ans * 10 + idx[p]
    cnt[idx[p]] -= 1
return ans
```

Each position is filled with the maximum available digit of the required parity, and the digits not chosen remain available for later positions. An exchange argument makes this optimal: any reachable number that differs at the first position where this construction differs must use a smaller digit of the same parity there, and the multiset of remaining digits is identical, so no suffix can compensate. The pointer is correct because it only moves while the current digit is exhausted, and the digits of one parity are `9, 7, ..., 1` or `8, 6, ..., 0`.

## Complexity

- **Time:** `O(D)` where `D <= 10` is the number of digits - each position is processed once and each pointer moves at most five times.
- **Space:** `O(1)` - a count array of ten entries.

## Edge cases

- A single digit: returned unchanged.
- All digits of one parity: they may still be reordered, e.g. `123` becomes `321`.
- Repeated digits such as `100`: the pointers work down to `0`.
- The leading digit can never become `0`, since `num` has no leading zero and the largest available same-parity digit at position 0 is at least the original one.
- `num = 10^9 = 1000000000`: `1` is odd and every other digit is even, so the result is unchanged.
