/**
 * The per-language CodeLingo courses, one unit list per playground language.
 *
 * Each language lives in its own module under this directory (a full learning
 * roadmap: basics, control flow, collections, OOP, functional programming,
 * concurrency/pub-sub and machine coding), with its curated lesson guides in
 * a sibling `*-guides` module. This file just registers them; it is a
 * `Partial` record because Python and Python3 are the same language and share
 * one track.
 */
import type { CodeLingoGuide, CodeLingoUnit } from '../../../learn/codelingo';
import type { LanguageId } from '../../../types';
import { C_UNITS } from './c';
import { C_GUIDES } from './c-guides';
import { CPP_UNITS } from './cpp';
import { CPP_GUIDES } from './cpp-guides';
import { CSHARP_UNITS } from './csharp';
import { CSHARP_GUIDES } from './csharp-guides';
import { DART_UNITS } from './dart';
import { DART_GUIDES } from './dart-guides';
import { ELIXIR_UNITS } from './elixir';
import { ELIXIR_GUIDES } from './elixir-guides';
import { ERLANG_UNITS } from './erlang';
import { ERLANG_GUIDES } from './erlang-guides';
import { GO_UNITS } from './go';
import { GO_GUIDES } from './go-guides';
import { JAVA_UNITS } from './java';
import { JAVA_GUIDES } from './java-guides';
import { JAVASCRIPT_UNITS } from './javascript';
import { JAVASCRIPT_GUIDES } from './javascript-guides';
import { KOTLIN_UNITS } from './kotlin';
import { KOTLIN_GUIDES } from './kotlin-guides';
import { PHP_UNITS } from './php';
import { PHP_GUIDES } from './php-guides';
import { PYTHON3_UNITS } from './python3';
import { PYTHON3_GUIDES } from './python3-guides';
import { RACKET_UNITS } from './racket';
import { RACKET_GUIDES } from './racket-guides';
import { RUBY_UNITS } from './ruby';
import { RUBY_GUIDES } from './ruby-guides';
import { RUST_UNITS } from './rust';
import { RUST_GUIDES } from './rust-guides';
import { SCALA_UNITS } from './scala';
import { SCALA_GUIDES } from './scala-guides';
import { SWIFT_UNITS } from './swift';
import { SWIFT_GUIDES } from './swift-guides';
import { TYPESCRIPT_UNITS } from './typescript';
import { TYPESCRIPT_GUIDES } from './typescript-guides';

export const LANGUAGE_UNITS: Partial<Record<LanguageId, CodeLingoUnit[]>> = {
  c: C_UNITS,
  cpp: CPP_UNITS,
  csharp: CSHARP_UNITS,
  dart: DART_UNITS,
  elixir: ELIXIR_UNITS,
  erlang: ERLANG_UNITS,
  go: GO_UNITS,
  java: JAVA_UNITS,
  javascript: JAVASCRIPT_UNITS,
  kotlin: KOTLIN_UNITS,
  php: PHP_UNITS,
  python3: PYTHON3_UNITS,
  racket: RACKET_UNITS,
  ruby: RUBY_UNITS,
  rust: RUST_UNITS,
  scala: SCALA_UNITS,
  swift: SWIFT_UNITS,
  typescript: TYPESCRIPT_UNITS,
};

/**
 * The curated guide for each lesson, keyed by lesson id, per language. A
 * lesson without an entry stays a plain exercise run.
 */
export const LANGUAGE_GUIDES: Partial<Record<LanguageId, Record<string, CodeLingoGuide>>> = {
  c: C_GUIDES,
  cpp: CPP_GUIDES,
  csharp: CSHARP_GUIDES,
  dart: DART_GUIDES,
  elixir: ELIXIR_GUIDES,
  erlang: ERLANG_GUIDES,
  go: GO_GUIDES,
  java: JAVA_GUIDES,
  javascript: JAVASCRIPT_GUIDES,
  kotlin: KOTLIN_GUIDES,
  php: PHP_GUIDES,
  python3: PYTHON3_GUIDES,
  racket: RACKET_GUIDES,
  ruby: RUBY_GUIDES,
  rust: RUST_GUIDES,
  scala: SCALA_GUIDES,
  swift: SWIFT_GUIDES,
  typescript: TYPESCRIPT_GUIDES,
};
