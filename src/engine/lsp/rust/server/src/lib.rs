//! The Rust analyzer behind codebro's worker-hosted Rust language server.
//!
//! This is a rust-analyzer subset built from the published `ra_ap_*` crates,
//! compiled for `wasm32-wasip1` and driven as a *reactor*: instead of owning
//! stdin/stdout like a WASI command, it exports one function per LSP feature and
//! keeps the open buffer's `Analysis` in a state object whose pointer the
//! JavaScript host holds. That is what makes it usable from a Web Worker,
//! where a blocking stdin read would deadlock the worker's event loop.
//!
//! The analysis is `Analysis::from_single_file` - rust-analyzer's own public
//! single-file entry point: no cargo, no sysroot, no process spawning. The
//! guest's rust-analyzer has no Rust standard-library sources either, so this
//! is close to the in-guest server's effective surface for one buffer.
//!
//! Strings cross the boundary as UTF-8. LSP positions are UTF-16 based, so the
//! `LineIndex` here converts between LSP positions and rust-analyzer's byte
//! `TextRange`s, exactly as the editor and the in-guest server agree.

use std::sync::Mutex;

use ra_ap_hir::PrefixKind;
use ra_ap_ide::{
    Analysis, AssistResolveStrategy, CallableSnippets, CompletionConfig, CompletionFieldsToResolve,
    DiagnosticsConfig, FileId, FilePosition, FileRange, GotoDefinitionConfig, HoverConfig,
    HoverDocFormat, RaFixtureConfig, Severity, SubstTyLen, TextRange, TextSize,
};
use ra_ap_ide_db::imports::insert_use::{ImportGranularity, InsertUseConfig};
use ra_ap_paths::AbsPathBuf;
use serde_json::{json, Value};
use triomphe::Arc;

/// The open buffer, its analysis and the file id rust-analyzer assigned it.
#[derive(Default)]
pub struct ServerState {
    text: String,
    analysis: Option<Analysis>,
    file_id: Option<FileId>,
}

impl ServerState {
    /// Rebuilds the single-file analysis from the current buffer text.
    fn refresh(&mut self) {
        let (analysis, file_id) = Analysis::from_single_file(
            self.text.clone(),
            Arc::new(AbsPathBuf::assert("/".into())),
        );
        self.analysis = Some(analysis);
        self.file_id = Some(file_id);
    }

    /// The LSP position as a rust-analyzer file position (UTF-16 columns).
    fn position(&self, line: u32, character: u32) -> Option<FilePosition> {
        let file_id = self.file_id?;
        let offset = LineIndex::new(&self.text).offset(line as usize, character as usize);
        Some(FilePosition {
            file_id,
            offset: TextSize::from(offset as u32),
        })
    }

    fn diagnostics(&self) -> Value {
        let (Some(analysis), Some(file_id)) = (&self.analysis, self.file_id) else {
            return json!([]);
        };
        let diagnostics = analysis
            .full_diagnostics(
                &diagnostics_config(),
                AssistResolveStrategy::None,
                file_id,
            )
            .unwrap_or_default();
        let lines = LineIndex::new(&self.text);
        Value::Array(
            diagnostics
                .iter()
                .map(|diagnostic| {
                    json!({
                        "range": lines.range(diagnostic.range.range),
                        "severity": severity(diagnostic.severity),
                        "source": "rust-analyzer",
                        "message": diagnostic.message,
                    })
                })
                .collect(),
        )
    }

    fn hover(&self, line: u32, character: u32) -> Value {
        let (Some(analysis), Some(position)) = (&self.analysis, self.position(line, character))
        else {
            return Value::Null;
        };
        let range = FileRange {
            file_id: position.file_id,
            range: TextRange::empty(position.offset),
        };
        match analysis.hover(&hover_config(), range).unwrap_or_default() {
            Some(hover) => json!({
                "contents": { "kind": "markdown", "value": hover.info.markup.to_string() },
                "range": LineIndex::new(&self.text).range(hover.range),
            }),
            None => Value::Null,
        }
    }

    fn completion(&self, line: u32, character: u32) -> Value {
        let (Some(analysis), Some(position)) = (&self.analysis, self.position(line, character))
        else {
            return json!({ "isIncomplete": false, "items": [] });
        };
        let items = analysis
            .completions(&completion_config(), position, None)
            .unwrap_or_default()
            .unwrap_or_default();
        let items: Vec<Value> = items
            .into_iter()
            .take(200)
            .map(|item| {
                let mut value = serde_json::Map::new();
                value.insert("label".to_owned(), json!(item.label.primary.as_str()));
                if let Some(detail) = item.detail {
                    value.insert("detail".to_owned(), json!(detail));
                }
                if let Some(documentation) = item.documentation {
                    value.insert("documentation".to_owned(), json!(documentation.as_str()));
                }
                Value::Object(value)
            })
            .collect();
        json!({ "isIncomplete": false, "items": items })
    }

    /// Definition targets in this buffer, as LSP ranges (the host adds the URI).
    fn definition(&self, line: u32, character: u32) -> Value {
        let (Some(analysis), Some(position)) = (&self.analysis, self.position(line, character))
        else {
            return json!([]);
        };
        let config = GotoDefinitionConfig {
            ra_fixture: RaFixtureConfig::default(),
        };
        let ranges: Vec<Value> = analysis
            .goto_definition(position, &config)
            .unwrap_or_default()
            .map(|targets| {
                let lines = LineIndex::new(&self.text);
                targets
                    .info
                    .into_iter()
                    .filter(|target| Some(target.file_id) == self.file_id)
                    .map(|target| lines.range(target.focus_range.unwrap_or(target.full_range)))
                    .collect()
            })
            .unwrap_or_default();
        Value::Array(ranges)
    }
}

fn severity(severity: Severity) -> u8 {
    match severity {
        Severity::Error => 1,
        Severity::Warning => 2,
        Severity::WeakWarning => 3,
        Severity::Allow => 4,
    }
}

/// Native diagnostics, matching the guest's rust-analyzer configuration:
/// experimental diagnostics on (the guest's rust-analyzer.toml enables them)
/// but style lints off, so a practice buffer is not covered in clippy advice.
fn diagnostics_config() -> DiagnosticsConfig {
    DiagnosticsConfig {
        style_lints: false,
        ..DiagnosticsConfig::test_sample()
    }
}

fn hover_config() -> HoverConfig<'static> {
    HoverConfig {
        links_in_hover: true,
        memory_layout: None,
        documentation: true,
        format: HoverDocFormat::Markdown,
        keywords: true,
        max_trait_assoc_items_count: None,
        max_fields_count: Some(5),
        max_enum_variants_count: Some(5),
        max_subst_ty_len: SubstTyLen::Unlimited,
        show_drop_glue: false,
        ra_fixture: RaFixtureConfig::default(),
    }
}

fn completion_config() -> CompletionConfig<'static> {
    CompletionConfig {
        enable_postfix_completions: true,
        enable_imports_on_the_fly: true,
        enable_self_on_the_fly: true,
        enable_private_editable: false,
        enable_term_search: false,
        enable_turbofish: true,
        term_search_fuel: 200,
        full_function_signatures: false,
        callable: Some(CallableSnippets::FillArguments),
        add_colons_to_module: true,
        add_semicolon_to_unit: true,
        snippet_cap: None,
        insert_use: InsertUseConfig {
            granularity: ImportGranularity::Crate,
            prefix_kind: PrefixKind::Plain,
            enforce_granularity: true,
            group: true,
            skip_glob_imports: true,
        },
        prefer_no_std: false,
        prefer_prelude: true,
        prefer_absolute: false,
        snippets: Vec::new(),
        limit: None,
        fields_to_resolve: CompletionFieldsToResolve::empty(),
        exclude_flyimport: vec![],
        exclude_traits: &[],
        enable_auto_await: true,
        enable_auto_iter: true,
        enable_auto_dyn: true,
        ra_fixture: RaFixtureConfig::default(),
    }
}

/* ------------------------------ host boundary ----------------------------- */

/// The wasm memory the host writes input into and reads results from. Both
/// buffers are static so their pointers stay valid between the host's calls.
static INPUT: Mutex<Vec<u8>> = Mutex::new(Vec::new());
static RESULT: Mutex<Vec<u8>> = Mutex::new(Vec::new());

/// Reserves `len` bytes for one incoming message; returns their address.
#[no_mangle]
pub extern "C" fn cb_alloc(len: usize) -> *mut u8 {
    let mut input = INPUT.lock().expect("input buffer");
    input.clear();
    input.resize(len, 0);
    input.as_mut_ptr()
}

/// The address of the last feature's JSON result.
#[no_mangle]
pub extern "C" fn cb_result_ptr() -> *const u8 {
    RESULT.lock().expect("result buffer").as_ptr()
}

fn set_result(value: Value) -> usize {
    let text = serde_json::to_string(&value).unwrap_or_else(|_| "null".to_owned());
    let mut result = RESULT.lock().expect("result buffer");
    result.clear();
    result.extend_from_slice(text.as_bytes());
    result.len()
}

fn state_ref(state: *mut ServerState) -> Option<&'static mut ServerState> {
    // The pointer comes from `create` and stays valid until the host calls
    // `destroy`; wasm32-wasip1 is single-threaded, so no aliasing can happen.
    unsafe { state.as_mut() }
}

fn text(ptr: *const u8, len: usize) -> String {
    let bytes = unsafe { std::slice::from_raw_parts(ptr, len) };
    String::from_utf8_lossy(bytes).into_owned()
}

/// Allocates a state object; the host owns the returned pointer.
#[no_mangle]
pub extern "C" fn cb_create() -> *mut ServerState {
    Box::into_raw(Box::new(ServerState::default()))
}

/// Frees a state object created by `create`.
#[no_mangle]
pub extern "C" fn cb_destroy(state: *mut ServerState) {
    if !state.is_null() {
        drop(unsafe { Box::from_raw(state) });
    }
}

/// Opens (or replaces) the document and returns its diagnostics JSON length.
#[no_mangle]
pub extern "C" fn cb_open(state: *mut ServerState, ptr: *const u8, len: usize) -> usize {
    let Some(server) = state_of(state) else {
        return 0;
    };
    server.text = text(ptr, len);
    server.refresh();
    set_result(server.diagnostics())
}

/// Applies a full-document change and returns the diagnostics JSON length.
#[no_mangle]
pub extern "C" fn cb_change(state: *mut ServerState, ptr: *const u8, len: usize) -> usize {
    cb_open(state, ptr, len)
}

/// Drops the open document's analysis.
#[no_mangle]
pub extern "C" fn cb_close(state: *mut ServerState) {
    if let Some(server) = state_of(state) {
        server.text.clear();
        server.analysis = None;
        server.file_id = None;
    }
}

#[no_mangle]
pub extern "C" fn cb_hover(state: *mut ServerState, line: u32, character: u32) -> usize {
    match state_of(state) {
        Some(server) => set_result(server.hover(line, character)),
        None => set_result(Value::Null),
    }
}

#[no_mangle]
pub extern "C" fn cb_completion(state: *mut ServerState, line: u32, character: u32) -> usize {
    match state_of(state) {
        Some(server) => set_result(server.completion(line, character)),
        None => set_result(json!({ "isIncomplete": false, "items": [] })),
    }
}

#[no_mangle]
pub extern "C" fn cb_definition(state: *mut ServerState, line: u32, character: u32) -> usize {
    match state_of(state) {
        Some(server) => set_result(server.definition(line, character)),
        None => set_result(json!([])),
    }
}

fn state_of(state: *mut ServerState) -> Option<&'static mut ServerState> {
    if state.is_null() {
        None
    } else {
        state_ref(state)
    }
}

/* -------------------------------- positions ------------------------------- */

/// Byte offsets to LSP (0-based line, UTF-16 column) positions and back.
struct LineIndex<'a> {
    text: &'a str,
    starts: Vec<usize>,
}

impl<'a> LineIndex<'a> {
    fn new(text: &'a str) -> Self {
        let mut starts = vec![0];
        starts.extend(text.match_indices('\n').map(|(index, _)| index + 1));
        Self { text, starts }
    }

    fn position(&self, offset: usize) -> Value {
        let offset = offset.min(self.text.len());
        let line = self.starts.partition_point(|start| *start <= offset) - 1;
        let line_start = self.starts[line];
        let column = self.text[line_start..offset]
            .chars()
            .map(char::len_utf16)
            .sum::<usize>();
        json!({ "line": line, "character": column })
    }

    fn range(&self, range: TextRange) -> Value {
        json!({
            "start": self.position(usize::from(range.start())),
            "end": self.position(usize::from(range.end())),
        })
    }

    fn offset(&self, line: usize, character: usize) -> usize {
        let Some(&start) = self.starts.get(line) else {
            return self.text.len();
        };
        let mut units = 0;
        for (index, ch) in self.text[start..].char_indices() {
            if units >= character {
                return start + index;
            }
            units += ch.len_utf16();
        }
        self.text.len()
    }
}
