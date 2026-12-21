A k-mirror number is a positive integer that is a palindrome in base 10 **and** in base `k`, without leading zeros. Sum the `n` smallest ones, with `n <= 30` and `2 <= k <= 9`. The naive trap is scanning integers upward and testing both bases: k-mirror numbers thin out fast, so for `k = 2` the 30th one is far beyond what a linear scan can reach comfortably.

## The key observation

Decimal palindromes are extremely dense compared to numbers that are palindromic in two bases, and every decimal palindrome is determined by its first half: mirror the half and you have the whole number. So enumerate only decimal palindromes - about `2 * 10^(l/2)` of them per length `l` - and keep those that are also base-`k` palindromes. Generating by increasing length, and by increasing half within a length, visits the candidates in increasing numeric order, so the first `n` hits are exactly the `n` smallest k-mirror numbers.

## Approach

For each decimal length `l`, the half ranges over `[10^floor((l-1)/2), 10^floor((l+1)/2))` - exactly the halves with no leading zero and the right digit count. Build the palindrome from half `i`: append the digits of `i` reversed, except that for odd `l` the middle digit (the last digit of `i`) is not repeated. Test the result for base-`k` symmetry by extracting its base-`k` digits and comparing from both ends.

```text
ans = 0
for l = 1, 2, 3, ...:
    lo = 10^floor((l - 1) / 2)
    hi = 10^floor((l + 1) / 2)
    for i from lo to hi - 1:
        v = i
        j = i if l is even else i / 10
        while j > 0:
            v = v * 10 + j % 10
            j = j / 10
        if isBaseKPalindrome(v, k):
            ans += v
            n -= 1
            if n == 0:
                return ans

isBaseKPalindrome(x, k):
    digits = []
    while x > 0:
        digits.push(x % k)
        x = x / k
    compare digits from both ends
```

Every generated `v` is a decimal palindrome by construction, and every decimal palindrome of length `l` comes from exactly one half `i` in the range: its first `ceil(l/2)` digits, which start non-zero. Since all length-`l` palindromes are smaller than all length-`l+1` ones and within a length a larger half gives a larger palindrome, the enumeration is strictly increasing. Filtering preserves that order, so the accumulated hits are the smallest k-mirror numbers, and summing until `n` reaches zero gives the requested total. The search is unbounded by design; the small `n` keeps it practical.

## Complexity

- **Time:** `O(P * log_k V)` where `P` is the number of decimal palindromes examined until the `n`-th hit and `V` the largest value - a base-`k` digit check per candidate.
- **Space:** `O(log_k V)` for the digit buffer.

## Edge cases

- `n = 1`: the answer is `1`, a palindrome in every base.
- Single-digit numbers: `1..9` are decimal palindromes; they are k-mirror only when the digit is a single base-`k` digit or otherwise palindromic (for `k = 2`: `1, 3, 5, 7, 9` give `25`).
- Odd length: the middle digit is not duplicated (`j = i / 10`).
- Even length: the whole half is mirrored (`j = i`).
- Leading zeros cannot occur because the half starts at `10^...`.
- The sum can exceed 32 bits, so accumulate in 64-bit.
- `k = 2` is the sparsest case and the one that punishes a linear scan.
