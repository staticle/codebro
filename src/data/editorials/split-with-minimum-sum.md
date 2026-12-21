Given a positive integer `num`, split its digits into two numbers (in any order, leading zeros allowed) and minimize their sum. `num` has at most 10 digits, so trying every split is exponential, and greedily building one number while dumping the rest into the other is not optimal either.

## The key observation

The sum is $\sum d \cdot 10^p$ over all digits, where $p$ is the place value each digit ends up at. A digit costs more the higher its place, so the largest digits must get the smallest places and the smallest digits the largest places. The lengths should also be as balanced as possible: if one number had at least two more digits than the other, moving the longer one's leading digit to become the leading digit of the shorter would change its place from $10^{L_1-1}$ to $10^{L_2}$ with $L_2 \le L_1 - 2$, strictly reducing the sum. So the optimal lengths differ by at most one.

With balanced lengths the available places are two copies of each $10^0, \dots, 10^{\lfloor n/2 \rfloor - 1}$, plus one extra $10^{\lfloor n/2 \rfloor}$ when $n$ is odd. Sorting the digits ascending and filling places in descending order realizes exactly this pairing.

## Approach

Count the digits, then rebuild both numbers: walk the digits in ascending order, appending each to the number selected by `i & 1`, alternating `ans[0]`, `ans[1]`. Since each append shifts the chosen number left by one place, the earliest (smallest) digits land on the most significant places and later (larger) digits on less significant ones. Return `ans[0] + ans[1]`.

```text
cnt = count of each digit in num
n = number of digits
ans = [0, 0]
j = 0
for i in 0 .. n - 1:
    while cnt[j] == 0:
        j += 1
    cnt[j] -= 1
    ans[i & 1] = ans[i & 1] * 10 + j
return ans[0] + ans[1]
```

The construction assigns digits in non-decreasing order to places in non-increasing order. Any other assignment can be improved by swapping an inverted pair: if $a < b$ but $a$ sits at place $p_a \le p_b$, swapping them changes the sum by $(b-a)(10^{p_a} - 10^{p_b}) \le 0$. Repeated swaps reach the sorted assignment without increasing the sum, so it is optimal. Alternating also gives the optimal balanced lengths, so no better split exists.

## Complexity

- **Time:** $O(n)$ with counting, where $n \le 10$ is the number of digits; $O(n \log n)$ if sorting instead.
- **Space:** $O(1)$ - a fixed ten-entry count array.

## Edge cases

- `num = 10`: digits 0 and 1 give $0 + 1 = 1$.
- `num = 100`: the zeros go first, $0 + 1 = 1$.
- Repeated digits, `num = 11`: $1 + 1 = 2$.
- `num = 4325`: sorted digits 2,3,4,5 give 24 + 35 = 59.
- `num = 687`: 68 + 7 = 75.
- Leading zeros are allowed, so a short rebuilt number is fine and handled naturally.
