Spell each digit of `n` as an English word, concatenate in digit order, and count distinct letters whose total frequency is odd. The trap is building the string and tallying every letter - correct but wasteful, and it hides the fact that only parity matters: a letter's count is odd exactly when its bit is set after toggling once per occurrence.

## Approach

Keep a 26-bit mask. For each digit (least significant first - order does not affect parity), XOR the bit of every letter in its word. A bit ends set exactly when the letter occurred an odd number of times, so the answer is the popcount.

```text
words = ["zero","one","two","three","four","five","six","seven","eight","nine"]
mask = 0
while n > 0:
    d = n % 10
    n = n // 10
    for c in words[d]:
        mask ^= 1 << (c - 'a')
return popcount(mask)
```

Each occurrence of a letter toggles its bit, so after all digits are processed bit `c` equals the parity of the number of occurrences of `c` in the concatenation - XOR is exactly addition modulo 2. The popcount therefore counts the letters with odd frequency, which is the required number. Processing digits from the least significant end only changes the order of toggles, and XOR commutes.

## Complexity

- **Time:** `O(d)` where `d` is the number of digits; each digit word has at most five letters.
- **Space:** `O(1)` - a single integer mask.

## Edge cases

- `n = 10^9`: ten digits, still trivial.
- Repeated digits toggle their letters twice and cancel.
- Letters shared between words (`one` and `nine` both contain `n` and `e`) are handled by the shared bits.
- Digit `0` spells `zero`, so a zero digit toggles `z`, `e`, `r`, `o`.
- The `while n > 0` loop matches the constraint `n >= 1`; `n = 0` would return 0.
- Leading zeros are not part of an integer, so they never appear.
