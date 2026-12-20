## Rust

- Shape: `impl Solution { pub fn name(params) -> RET { ... } }` — exactly as the
  starter template shows. No `main`.
- **Nothing is imported for you** except `Rc` and `RefCell` on node problems.
  Write your own `use` statements for everything else, and do not import
  `Rc`/`RefCell` yourself.
- Panics kill every case: indexing out of bounds, `unwrap()` on `None`/`Err`,
  integer overflow, and slicing on a non-char boundary. Prefer `get()`,
  `checked_*`, and `chars()` over byte slicing.
- Prefer `i64`/`u64` where the reference relies on 64-bit arithmetic; `i32`
  overflow panics here rather than wrapping.
- Node problems arrive as `Option<Box<ListNode>>` / `Option<Rc<RefCell<TreeNode>>>`.
  Keep the shape the signature declares.
