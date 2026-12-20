/**
 * The slice of the Language Server Protocol (and of JSON-RPC 2.0) that
 * codebro speaks: document synchronization, published diagnostics, completion
 * and hover.
 *
 * LSP positions are 0-based lines and UTF-16 code-unit offsets; CodeMirror
 * positions are UTF-16 code-unit offsets too, so `character` maps directly to
 * a column inside a line.
 */

export interface Position {
  line: number;
  character: number;
}

export interface Range {
  start: Position;
  end: Position;
}

/** A definition target: a document URI plus the range to select. */
export interface Location {
  uri: string;
  range: Range;
}

/** The link form servers may return when the client advertises linkSupport. */
interface LocationLink {
  targetUri: string;
  targetRange: Range;
  targetSelectionRange: Range;
  originSelectionRange?: Range;
}

export type DefinitionResponse = Location | Location[] | LocationLink[] | null;

export interface MarkupContent {
  kind: 'plaintext' | 'markdown';
  value: string;
}

type MarkedString = string | { language: string; value: string };

export enum DiagnosticSeverity {
  Error = 1,
  Warning = 2,
  Information = 3,
  Hint = 4,
}

export interface Diagnostic {
  range: Range;
  severity?: DiagnosticSeverity;
  code?: string | number;
  codeDescription?: { href: string };
  source?: string;
  message: string;
}

export interface PublishDiagnosticsParams {
  uri: string;
  version?: number;
  diagnostics: Diagnostic[];
}

/** Only the kinds codebro maps to CodeMirror completion icons. */
export enum CompletionItemKind {
  Method = 2,
  Function = 3,
  Field = 5,
  Variable = 6,
  Class = 7,
  Module = 9,
  Property = 10,
  Keyword = 14,
  Struct = 22,
}

interface TextEdit {
  range: Range;
  newText: string;
}

/** Extra label parts servers may attach to a completion item. */
interface CompletionLabelDetails {
  detail?: string;
  description?: string;
}

export interface CompletionItem {
  label: string;
  kind?: CompletionItemKind;
  tags?: number[];
  detail?: string;
  labelDetails?: CompletionLabelDetails;
  documentation?: string | MarkupContent;
  sortText?: string;
  filterText?: string;
  insertText?: string;
  insertTextFormat?: 1 | 2;
  textEdit?: TextEdit;
  /** Opaque server data echoed back in completionItem/resolve. */
  data?: unknown;
}

export interface CompletionList {
  isIncomplete: boolean;
  items: CompletionItem[];
}

export interface Hover {
  contents: MarkupContent | MarkedString | MarkedString[];
  range?: Range;
}

interface WorkspaceFolder {
  uri: string;
  name: string;
}

interface ClientCapabilities {
  general?: {
    positionEncodings?: string[];
  };
  textDocument?: {
    synchronization?: {
      dynamicRegistration?: boolean;
      didSave?: boolean;
      willSave?: boolean;
    };
    completion?: {
      dynamicRegistration?: boolean;
      completionItem?: {
        snippetSupport?: boolean;
        documentationFormat?: string[];
      };
    };
    hover?: {
      dynamicRegistration?: boolean;
      contentFormat?: string[];
    };
    definition?: {
      dynamicRegistration?: boolean;
      linkSupport?: boolean;
    };
    publishDiagnostics?: {
      relatedInformation?: boolean;
      versionSupport?: boolean;
    };
  };
  workspace?: {
    configuration?: boolean;
    workspaceFolders?: boolean;
  };
  window?: {
    workDoneProgress?: boolean;
  };
}

export interface InitializeParams {
  processId: number | null;
  clientInfo?: { name: string; version?: string };
  rootUri: string | null;
  rootPath?: string | null;
  capabilities: ClientCapabilities;
  initializationOptions?: unknown;
  workspaceFolders?: WorkspaceFolder[] | null;
  trace?: 'off' | 'messages' | 'verbose';
}

interface TextDocumentSyncOptions {
  openClose?: boolean;
  /** 0 none, 1 full, 2 incremental. */
  change?: number;
  willSave?: boolean;
  willSaveWaitUntil?: boolean;
  save?: boolean | { includeText?: boolean };
}

interface CompletionOptions {
  triggerCharacters?: string[];
  resolveProvider?: boolean;
}

export interface ServerCapabilities {
  positionEncoding?: string;
  textDocumentSync?: number | TextDocumentSyncOptions;
  completionProvider?: CompletionOptions;
  hoverProvider?: boolean | Record<string, unknown>;
  definitionProvider?: boolean | Record<string, unknown>;
  diagnosticProvider?: Record<string, unknown>;
  workspace?: {
    workspaceFolders?: { supported?: boolean; changeNotifications?: boolean | string };
  };
}

export interface InitializeResult {
  capabilities: ServerCapabilities;
  serverInfo?: { name: string; version?: string };
}

/* ------------------------------- JSON-RPC --------------------------------- */

export interface RequestMessage {
  jsonrpc: '2.0';
  id: number | string;
  method: string;
  params?: unknown;
}

interface NotificationMessage {
  jsonrpc: '2.0';
  method: string;
  params?: unknown;
}

interface ResponseError {
  code: number;
  message: string;
  data?: unknown;
}

export interface ResponseMessage {
  jsonrpc: '2.0';
  id: number | string | null;
  result?: unknown;
  error?: ResponseError;
}

export type JsonRpcMessage = RequestMessage | NotificationMessage | ResponseMessage;
