# Huffman coding

**Huffman coding** builds an optimal prefix code from symbol frequencies:
repeatedly merge the two lightest trees until one remains. Frequent symbols end
up shallow in the tree, so they get short codewords; reading left edge = 0 and
right edge = 1 turns the tree into a code table.

## Controls

- **Text** — the source. Blank means `aaaabbbccd`; up to 40 characters.

There is no separate frequency input: UBC derives the frequencies from the
characters of the text, and so do we. Type any string and the symbol counts,
the merge order, the tree and the code table all follow from it.

## Operations

- **build** — count each character, put every symbol in a leaf, then pop the
  two lightest trees and push a merged node whose total is their sum; repeat
  until one tree remains. The merge log narrates each round.
- **reset** — back to the frequency cells for the current text.
- **encode** — walk from the root to each leaf, emitting 0 for left and 1 for
  right. A text with a single distinct symbol gets the one-bit code `0`: a
  unary alphabet still has to emit at least one bit per symbol.

```text
text  aaaabbbccd  →  a=4 b=3 c=2 d=1
merge d+c → 3; merge that with b → 6; merge a+6 → root 10
codes: a=0  b=11  c=101  d=100
weighted length 4·1 + 3·2 + 2·3 + 1·3 = 19 = the total merge cost (3 + 6 + 10)
```

The codes are prefix-free by construction — no codeword is a prefix of another
— so the bit stream can be read left to right without a separator.

## Complexity

| operation | cost |
| --- | --- |
| build | O(n log n) |
| encode | O(total length) |

## Applications

Prefix compression in DEFLATE and JPEG; the same merge-the-two-smallest idea
appears in merge insertion sort and optimal merge patterns.