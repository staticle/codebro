The grid has `n + 2` horizontal and `m + 2` vertical bars, and we may remove any subset of the listed internal bars. Removing one bar merges the two cells on either side, so a block of consecutive removed bars creates a hole that many cells wide plus one. The dimensions reach `10^9`, which rules out building the grid, but the removable lists have at most 100 entries: only bars from those lists can ever change the shape of a hole, so the answer depends entirely on their runs. The naive trap is scanning unit cells or trying every subset of removals; neither is needed, since removing more consecutive bars never hurts.

## Approach

- For horizontal bars, sort `hBars` and find the longest run of consecutive integers (`x, x+1, x+2, ...`).
- Do the same for `vBars`.
- A run of `r` consecutive removable bars spans `r + 1` cells in that direction, so the best widths are `runH + 1` and `runV + 1`.
- A square hole must fit both directions: its side is `min(runH + 1, runV + 1)`, and the answer is that side squared.

```text
f(bars):
    sort(bars)
    best = run = 1
    for i from 1 to bars.length - 1:
        if bars[i] == bars[i - 1] + 1:
            run += 1
            best = max(best, run)
        else:
            run = 1
    return best + 1

side = min(f(hBars), f(vBars))
return side * side
```

In one direction, a hole is a contiguous set of removed bars; its width in cells is one more than the number of bars. Consecutive runs are therefore exactly the possible widths, and the longest run gives the maximum. `f` computes the longest run (there is always at least one bar, so `best + 1 >= 2`) and adds the cell. A square hole with side `d` needs a width of at least `d` in both directions, so the largest possible side is the minimum of the two maxima; a smaller square always fits inside a wider hole, so the bound is attainable. The area is `side^2`.

## Complexity

- **Time:** `O(h log h + v log v)` for the two sorts, with `h` and `v` at most 100.
- **Space:** `O(1)` extra - the sorts are in place and only counters are kept.

## Edge cases

- No two removable bars adjacent: each direction spans 2 cells, answer 4.
- One removable bar in each direction: also 4.
- A long run in one direction but a short one in the other: the minimum caps the side.
- Input lists are not sorted: sort first.
- `n` or `m` being huge changes nothing, because runs are bounded by the list length.
