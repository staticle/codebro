Each entry of `paths` describes one directory followed by its files, each file written as `name(content)`. Two files are duplicates when their contents are equal, and the answer groups the full paths `directory/name` of every file whose content appears at least twice. The total input is bounded by `5 * 10^5` characters, so the intended solution is a single linear parse. The naive trap is comparing files pairwise, which is quadratic in the number of files and re-reads contents; a second trap is grouping by file name instead of content, or mishandling the delimiters - the content sits between the first `(` and the final `)`, and since file names contain dots but no parentheses, those two positions are unambiguous.

## Approach

Build one hash map from content to the list of paths that contain it:

- For each string in `paths`, split on spaces. The first token is the directory; every later token is a file.
- For a file token, find the index `i` of the first `(`. The name is the prefix, and the content is the slice from `i + 1` to the end minus the trailing `)`.
- Append `directory + "/" + name` to the map entry for that content.
- Return every map value whose list has length at least two.

```text
groups = {}
for entry in paths:
    tokens = entry.split(" ")
    dir = tokens[0]
    for file in tokens[1:]:
        i = file.index("(")
        name = file[0:i]
        content = file[i+1 : len(file)-1]
        groups[content].append(dir + "/" + name)
return [v for v in groups.values() if len(v) > 1]
```

The hash map is the whole algorithm: paths with identical content land in the same bucket regardless of directory, and the final filter discards contents that occur only once. Order inside a group and order of groups are irrelevant because the problem accepts any order.

The invariant is that after processing the first `t` entries, `groups[c]` contains exactly the full paths of all files seen so far whose content is `c`. Each file token is parsed once and appended to exactly one bucket, so no path is missed or duplicated. Two files are duplicates precisely when they share a content key, so a bucket has two or more paths exactly when it is a valid duplicate group - which is why filtering by length is correct.

## Complexity

- **Time:** `O(C)` where `C` is the total number of input characters - splitting, slicing and hashing each token is linear in its length, and the content strings are hashed once per file.
- **Space:** `O(C)` for the stored paths and content keys, plus the output. The content itself is not copied per file beyond the key.

## Edge cases

- No duplicates: every bucket has one path, returns `[]`.
- The same content in many directories: one group containing all of those paths.
- The same content twice in one directory under different names: both paths are kept.
- A root-only entry (`m = 0`): the first token is still the directory, so parsing is unchanged.
- File names containing dots: only the first `(` splits name from content, so dots are harmless.
- Contents that are a prefix of another content: keys are compared exactly, never by prefix.
