Every day you eat exactly 4 pizzas and gain the weight of just one of them: the largest on odd-numbered days (1-indexed), the second largest on even-numbered days. With $n$ a multiple of 4 and up to $2 \cdot 10^5$, the trap is to simulate the choice of groups day by day, or to greedily form four-pizza groups without seeing which sorted ranks end up being counted. The grouping only matters through those ranks.

## The key observation

Sort the pizzas ascending. With $d = n/4$ days there are $odd = \lceil d/2 \rceil$ odd days and $even = \lfloor d/2 \rfloor$ even days, and each day counts exactly one pizza - always the maximum of its group on an odd day, the second maximum on an even day. So exactly $d$ pizzas are counted, and the question is which ranks.

## Approach

- Sort `pizzas` ascending.
- The `odd` largest pizzas can all be counted as maxima: give the largest to the first odd day, the next to the second, and so on.
- An even day counts the second maximum of its group, so a strictly larger pizza must be grouped with it. After reserving the top `odd`, the best remaining candidates for that role are at positions `n - odd - 2`, `n - odd - 4`, ... - every other element, because the element in between is the larger partner of the same group.
- Add `even` such values, stepping down by two.

```text
sort pizzas ascending
days = n / 4
odd = (days + 1) / 2
even = days - odd
ans = sum(pizzas[n - odd : n])
i = n - odd - 2
repeat even times:
    ans += pizzas[i]
    i -= 2
return ans
```

The pattern is forced on the sorted values, largest first. The largest pizza should always be counted: if it sits uncounted in a group, swapping it with that group's counted pizza cannot decrease the gain. So the top `odd` become odd-day maxima. The next largest cannot be a maximum (no odd days left) and cannot be a counted second maximum either (nothing larger remains to pair with it), so it is an uncounted partner; the one after it is the best possible second maximum, and the argument repeats. Hence the algorithm's picks are the lexicographically best counted multiset, and its sum is the maximum.

## Complexity

- **Time:** $O(n \log n)$ for the sort plus an $O(n)$ scan.
- **Space:** $O(1)$ extra beyond the sorted input.

## Edge cases

- `n == 4`: one odd day, the answer is the largest pizza.
- All weights equal: every day counts that value, so the answer is $d$ times it.
- Ties in the sort: the alternating pattern still applies; equal values make the choice irrelevant.
- Large inputs: the total can reach about $5 \cdot 10^9$, which overflows 32-bit ints, so accumulate in 64-bit.
