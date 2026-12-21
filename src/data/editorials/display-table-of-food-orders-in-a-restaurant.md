Each order is `[customerName, tableNumber, foodItem]`. Build a display table: the first row is `"Table"` followed by every distinct food in alphabetical order; every other row is a table number followed by how many of each food that table ordered, with rows in increasing numeric table order. Customer names never appear.

The naive traps are ordering rows by insertion or by string comparison - `"10"` sorts before `"3"` lexicographically - and dropping zero entries, which must still be printed for every food column. Table numbers arrive as strings, so they must be parsed before sorting.

## Approach

One pass collects, per table, the list of foods ordered, and the set of all foods. Sort the foods once; that fixes the column order for the header and every row. Walk the tables in sorted numeric order and count their items.

```text
tables = map from int to list of food items
items = set of food items
for [name, table, food] in orders:
    tables[int(table)].append(food)
    items.add(food)
cols = sorted(items)
ans = [["Table"] + cols]
for table in sorted(tables.keys()):
    cnt = counts of tables[table]
    ans.append([str(table)] + [str(cnt[c]) for c in cols])
return ans
```

Each row is built from exactly the orders of its table, so the counts are correct by construction; iterating the sorted keys gives numeric order; and every food that appears anywhere has a column, so absent foods are filled with `"0"`. The header and rows share the same `cols` list, so columns line up. The output contains one row per distinct table - tables with no orders simply do not exist - plus the header.

## Complexity

- Time: $O(O + F \log F + T \cdot F)$ where $O$ is the number of orders, $F$ distinct foods, $T$ distinct tables. With $O \le 5 \cdot 10^4$, $T \le 500$ and small $F$, this is fast.
- Space: $O(O + T \cdot F)$ - the stored food lists and the table output.

## Edge cases

- A single order - one food column, one row with count 1.
- All orders at one table - one data row.
- Multiple customers ordering the same food at the same table - the count is the number of orders, not of customers.
- Food ordered at only one table - other rows show 0 in that column.
- Table numbers 1 and 500 - sorted numerically, not as strings.
- Food names containing spaces - kept verbatim in the header.
