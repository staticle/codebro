On an `8 x 8` chessboard there is exactly one white rook `'R'`, some white bishops `'B'`, and some black pawns `'p'`. The rook moves any distance along a row or column until it hits a piece or the edge, and it attacks a pawn if it can reach that pawn in one move. Count the attacked pawns. The naive trap is counting every pawn that shares a row or column with the rook: a bishop between them blocks the line, so pawns behind it are not attacked.

## Approach

1. Find the rook's coordinates.
2. For each of the four directions `(-1,0), (1,0), (0,-1), (0,1)`, walk outward one cell at a time.
3. Stop the walk when leaving the board or reaching a bishop.
4. If the next non-empty cell is a pawn, count it and stop that direction; empty cells are simply passed over.

```text
numRookCaptures(board):
    for (i, j) where board[i][j] == 'R':
        ans = 0
        for (dx, dy) in four directions:
            x = i + dx; y = j + dy
            while inside board and board[x][y] != 'B':
                if board[x][y] == 'p':
                    ans += 1
                    break
                x += dx; y += dy
        return ans
```

Along each ray, the first non-empty square is the only piece the rook can reach in that direction. If it is a pawn, the rook attacks exactly that one pawn; if it is a bishop or the edge, it attacks nothing. The walk stops at a bishop, so pawns further away are never counted, and it breaks after a pawn, so nothing beyond is double-counted. The four rays are disjoint apart from the rook itself, so summing them counts each attacked pawn exactly once. Since there is exactly one rook, returning from inside its loop is safe.

## Complexity

- **Time:** `O(1)` for this problem - at most 64 squares are examined, in practice at most four rays of seven steps (`O(n^2)` with `n = 8`).
- **Space:** `O(1)` - a handful of coordinates and a counter, the board untouched.

## Edge cases

- Rook in a corner: two directions leave the board immediately.
- Bishop adjacent in a direction: no captures along it.
- Pawn adjacent: counted once.
- Pawn behind a bishop: not counted.
- No pawns: `0`.
- Pawns on both sides of the rook on one row: both are counted, one per direction.
