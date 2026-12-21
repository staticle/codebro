A phone number arrives as digits mixed with spaces and dashes. Strip the separators, then group the digits into blocks of three, except that a trailing block of one digit is forbidden: the final two, three or four digits must become a single 2-block, a single 3-block, or two 2-blocks. Join everything with dashes. The input is tiny, but the naive trap is real: chunking blindly by three leaves an invalid single-digit block whenever the digit count is $1 \bmod 3$ (seven digits would become `123-456-7` instead of `123-45-67`).

## The key observation

Only the tail needs care. While more than four digits remain, a block of three is always safe. Once at most four digits remain, the rules are exhaustive: 2 digits become one block of 2, 3 digits one block of 3, and 4 digits two blocks of 2. So the algorithm is "take triples from the left, then fix up the last four or fewer".

## Approach

First remove every `-` and space. Let $n$ be the remaining digit count. Take the first $\lfloor n/3 \rfloor$ triples. If $n \bmod 3 = 1$, the last triple would leave a lone digit, so shorten it to two digits and append the final two digits as a new block. If $n \bmod 3 = 2$, simply append the final two digits. Join the blocks with dashes.

```text
digits = number with '-' and ' ' removed
n = len(digits)
blocks = [digits[3*i : 3*i + 3] for i in 0..n//3 - 1]
if n % 3 == 1:
    blocks[-1] = blocks[-1][:2]
    blocks.append(digits[-2:])
elif n % 3 == 2:
    blocks.append(digits[-2:])
return '-'.join(blocks)
```

## Correctness

The construction starts with $\lfloor n/3 \rfloor$ disjoint triples, consuming $3\lfloor n/3 \rfloor$ digits, leaving $r = n \bmod 3$ digits. For $r = 0$ nothing remains. For $r = 2$ the remaining two digits form a 2-block. For $r = 1$, the leftover digit cannot stand alone, so one digit is borrowed from the last triple: that triple becomes a 2-block, and the two remaining digits form another 2-block - exactly the rule for a final group of four. Every produced block has length 2 or 3, at most two 2-blocks appear and only at the end, and the concatenation of the blocks is the original digit string in order. So the output is the unique valid reformatting.

## Complexity

- **Time:** $O(n)$ - one pass to filter separators and linear work to build the blocks.
- **Space:** $O(n)$ for the digit string and the block list.

## Edge cases

- Two digits: no triples, remainder 2, output a single 2-block.
- Four digits: `blocks[-1]` exists (one triple), becomes a 2-block, and the final two are appended, yielding `xx-xx`.
- Three digits: one triple, nothing appended.
- Five digits: one triple plus a 2-block.
- Seven digits: two triples, the last shortened, plus a 2-block - the case the naive chunking gets wrong.
- Separators anywhere, including leading or trailing ones, are removed before anything else and never affect grouping.
- Digits may include leading zeros; the code treats the string as characters and never parses it as a number.
