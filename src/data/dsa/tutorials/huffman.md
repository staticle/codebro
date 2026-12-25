# Huffman coding

**Huffman coding** builds an optimal prefix code from symbol frequencies:
repeatedly merge the two lightest trees until one remains. Frequent symbols end
up shallow in the tree, so they get short codewords; reading left edge = 0 and
right edge = 1 turns the tree into a code table.

## Operations

- **build** — put every symbol in a leaf; pop the two lightest trees, push a
  merged node whose total is their sum; repeat until one tree remains.
- **encode** — walk from the root to each leaf, emitting 0 for left and 1 for right.

```text
a=4 b=3 c=2 d=1
merge c+d → 3; merge b+3 → 6; merge a+6 → root 10
codes: a=0  b=10  c=110  d=111
```

## Complexity

| operation | cost |
| --- | --- |
| build | O(n log n) |
| encode | O(total length) |

## Applications

Prefix compression in DEFLATE and JPEG; the same merge-the-two-smallest idea
appears in merge insertion sort and optimal merge patterns.