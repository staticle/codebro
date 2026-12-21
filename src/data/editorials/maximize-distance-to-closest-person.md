A row of seats, some occupied, with at least one empty and one occupied seat. Choose an empty seat maximizing the distance to the nearest person, and return that distance. $n \le 2 \cdot 10^4$, so scanning left and right from every empty seat is quadratic.

The trap is treating every gap the same. Between two occupied seats at positions $a < b$, the best distance is $\lfloor (b-a)/2 \rfloor$; but at the two ends there is no person on one side, so the distance is the whole gap to the nearest person, not half of it. `[1,0,0,0]` gives 3, not 1.

## Approach

One left-to-right pass:

1. Record the first occupied index and the last occupied index.
2. Whenever a new occupied seat is found after a previous one, update the largest distance between consecutive occupied seats.
3. The answer is the maximum of three candidates: `first` (sitting at index 0), `n - 1 - last` (sitting at the last index), and `max_gap // 2` (the middle of the widest interior gap).

```text
first = last = none; max_gap = 0
for i, c in seats:
    if c == 1:
        if last != none: max_gap = max(max_gap, i - last)
        if first == none: first = i
        last = i
return max(first, n - 1 - last, max_gap // 2)
```

Any empty seat is either before the first person, after the last, or between two consecutive people. Before the first (index $x < first$), the nearest person is the first at distance $first - x$, maximized at $x = 0$ giving `first`. After the last, symmetrically `n - 1 - last`. In an interior gap between $a$ and $b$, the distance for seat $x$ is $\min(x-a, b-x)$, maximized at the midpoint and equal to $\lfloor (b-a)/2 \rfloor$. The pass records every consecutive pair, so the largest interior gap gives the best interior choice. Taking the maximum over the three cases covers every empty seat.

## Complexity

- **Time:** $O(n)$ - a single pass.
- **Space:** $O(1)$ - three scalars.

## Edge cases

- `[1,0,0,0]` - the right edge wins with 3.
- `[0,1]` - the left edge wins with 1.
- People at both ends, `[1,0,0,0,1]` - the interior gap gives 2.
- Only one person - the two edge distances cover both sides; `[0,0,1,0]` gives 2.
- One empty seat - the three candidates all evaluate correctly.
- A tie between edge and middle - the maximum picks either.
