Given an integer, we may swap two of its digits at most once and want the largest possible result. There are at most nine digits, so trying every pair would pass, but the reference solves it in one pass with suffix maxima. The naive trap is to grab the overall largest digit and put it at the front: the improving swap must start at the leftmost digit that can grow, and when the maximum digit repeats, the rightmost copy is the correct partner.

## Approach

1. Convert the number to a digit array `s` of length `n`.
2. Build `d`, where `d[i]` is the index of the rightmost maximum digit in `s[i..n-1]`. Scan from the right: `d[n-1] = n-1`, and for `i = n-2 .. 0`, if `s[i] <= s[d[i+1]]` then `d[i] = d[i+1]`, otherwise `d[i] = i`. The `<=` is deliberate - on ties it keeps the later index.
3. Scan `i` from left to right and, at the first position with `s[i] < s[d[i]]`, swap `s[i]` with `s[d[i]]` and stop.
4. Convert back to an integer.

Rightmost matters: for 1993, swapping the leading 1 with the first 9 gives 9193, while swapping with the last 9 gives 9913.

```text
s = digits of num
d[n-1] = n-1
for i in n-2 down to 0:
    d[i] = (s[i] <= s[d[i+1]]) ? d[i+1] : i
for i in 0 .. n-1:
    if s[i] < s[d[i]]:
        swap(s[i], s[d[i]])
        break
return integer(s)
```

If the digits are already non-increasing, no swap improves the number and none is made. Otherwise let `i` be the first position with a larger digit to its right; everything before `i` is non-increasing and already as large as possible, so an optimal swap leaves that prefix alone and must place the largest available digit at `i`. Among equal largest digits, taking the rightmost one leaves the other copies in their higher positions, which is at least as good. The suffix-max array identifies exactly that index, so the greedy swap is optimal.

## Complexity

- **Time:** `O(d)` for `d` digits - two linear scans.
- **Space:** `O(d)` for the digit array and index array; `d <= 9`, so both are effectively constant.

## Edge cases

- A single digit: unchanged.
- Already maximal digits (9973): unchanged.
- Repeated maximum digits (1993): returns 9913.
- `num = 0`: stays 0.
- Zeros in the middle (102): returns 201; a leading zero can never be introduced because a swap only moves a strictly larger digit left.
