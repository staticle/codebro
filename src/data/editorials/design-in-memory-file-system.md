Design an in-memory file system supporting `ls`, `mkdir`, `addContentToFile` and `readContentFromFile` on absolute paths. All operations are guaranteed valid, so the real decisions are the representation and two ordering details: `ls` on a directory must return its entries in lexicographic order, while `ls` on a file returns just that file's name. A flat map from full path to content is the naive trap: listing a directory would mean scanning every key for a matching prefix, and `mkdir` would have to recreate intermediate directories by hand.

## Approach

Model the file system as a trie whose nodes are path components. Each node holds its `name`, an `is_file` flag, a list of appended content chunks, and a map from component name to child node. The root represents `/`.

- `insert(path, isFile)` splits the path on `/`, walks from the root creating any missing child, then marks the final node as a file or directory. For files it also stores the last component as `name`.
- `search(path)` performs the same walk without creating anything and returns the node (or null).
- `ls(path)` searches the node. If it is a file, return `[name]`; otherwise return the child map's keys, sorted.
- `mkdir(path)` is `insert(path, false)`.
- `addContentToFile(filePath, content)` is `insert(filePath, true)` followed by appending `content` to the node's chunk list.
- `readContentFromFile(filePath)` searches the node and joins its chunks.

```text
insert(path, isFile):
    node = root
    parts = split(path, '/') minus the leading empty part
    for part in parts:
        node.children[part] ||= new Node()
        node = node.children[part]
    node.isFile = isFile
    if isFile: node.name = parts[-1]
    return node

search(path):
    node = root
    for part in parts of path:
        if part not in node.children: return null
        node = node.children[part]
    return node

ls(path):
    node = search(path)
    if node.isFile: return [node.name]
    return sorted(node.children.keys)

mkdir(path): insert(path, false)
addContentToFile(path, content): insert(path, true).content.push(content)
readContentFromFile(path): return join(search(path).content)
```

The invariant is that every node corresponds to exactly one path prefix, and its children are keyed by the next component. `insert` restores that invariant after each component; `search` simply follows it. Because a file node is always the leaf of its path, `ls` can distinguish file from directory with one flag, and because chunks are appended in call order, joining them reproduces the content exactly.

## Complexity

- **Time:** `O(L)` per `insert`/`search`/`read`, where `L` is the number of path components (path length is at most 100). `ls` on a directory adds `O(k log k)` to sort its `k` entries.
- **Space:** `O(P + C)` for `P` distinct path components plus the total stored content.

## Edge cases

- `ls("/")` on a fresh system returns `[]`; the root is a directory with no children.
- A path of just `/` splits into one empty component, which the walk skips.
- `ls` on a file must return `[fileName]`, not the file's siblings.
- Appending to an existing file must concatenate, not replace.
- Shared prefixes (`/a/b` and `/a/c`) live under the same `/a` node, so listing `/a` shows both.
- Lexicographic order is a plain string sort of the component names.
