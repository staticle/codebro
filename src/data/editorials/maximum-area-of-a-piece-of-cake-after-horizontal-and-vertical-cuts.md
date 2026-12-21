Horizontal and vertical cuts slice an `h x w` cake into rectangles. Each piece's height is the distance between consecutive horizontal cuts (treating the top and bottom borders as cuts at 0 and `h`), and its width is the distance between consecutive vertical cuts (borders 0 and `w`). Since the two directions are independent, the largest piece uses the largest height gap and the largest width gap. The naive trap is enumerating every piece - up to $10^5$ cuts in each direction means $10^{10}$ rectangles - or taking the modulo before multiplying, or letting the product overflow in languages where `int` is 32-bit (it can reach about $10^{18}$).

## Approach

1. Append the borders 0 and `h` to `horizontalCuts`, and 0 and `w` to `verticalCuts`.
2. Sort both arrays.
3. Take the maximum adjacent difference in each: `x` for heights, `y` for widths.
4. Return `(x * y) mod (10^9 + 7)`, multiplying in 64-bit arithmetic first.

```text
horizontalCuts = horizontalCuts + [0, h]
verticalCuts = verticalCuts + [0, w]
sort horizontalCuts; sort verticalCuts
x = max(horizontalCuts[i] - horizontalCuts[i-1])
y = max(verticalCuts[i] - verticalCuts[i-1])
return (x * y) mod (10^9 + 7)
```

Every horizontal gap between consecutive sorted cuts spans some piece, and every vertical gap spans some piece; any combination of one horizontal and one vertical gap is itself a piece. Hence the maximum area is exactly the product of the two independent maxima. Sorting turns the cuts into consecutive intervals, so the adjacent differences are precisely those gaps. The modulo must be applied after choosing the maximum: reducing individual gaps first could reorder them and produce a wrong maximum.

## Complexity

- **Time:** $O(H \log H + V \log V)$ - dominated by sorting, where $H$ and $V$ are the numbers of cuts.
- **Space:** $O(H + V)$ for the extended arrays in the reference; the in-place Java version uses $O(1)$ extra beyond the input.

## Edge cases

- One horizontal and one vertical cut: the pieces come from gaps `{c, h-c}` and `{d, w-d}`.
- A cut adjacent to the border: it contributes a tiny gap, never a negative one.
- Both largest gaps in the middle: no special handling needed.
- Large `h` and `w`: the product needs 64-bit precision before the modulo.
- Duplicate cuts cannot occur per the constraints, but a zero difference would simply never be the maximum.
