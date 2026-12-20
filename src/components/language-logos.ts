/**
 * Official marks for the language tracks, one SVG per playground language.
 *
 * The files live in `src/assets/languages` and come from Simple Icons
 * (CC0), drawn in each language's brand color. Java and C# have no
 * trademark-free icon there, so their tracks use the OpenJDK and .NET marks;
 * the track title still names the language.
 */
import type { LanguageId } from '../types';
import c from '../assets/languages/c.svg';
import cpp from '../assets/languages/cpp.svg';
import csharp from '../assets/languages/csharp.svg';
import dart from '../assets/languages/dart.svg';
import elixir from '../assets/languages/elixir.svg';
import erlang from '../assets/languages/erlang.svg';
import go from '../assets/languages/go.svg';
import java from '../assets/languages/java.svg';
import javascript from '../assets/languages/javascript.svg';
import kotlin from '../assets/languages/kotlin.svg';
import php from '../assets/languages/php.svg';
import python from '../assets/languages/python3.svg';
import racket from '../assets/languages/racket.svg';
import ruby from '../assets/languages/ruby.svg';
import rust from '../assets/languages/rust.svg';
import scala from '../assets/languages/scala.svg';
import swift from '../assets/languages/swift.svg';
import typescript from '../assets/languages/typescript.svg';

export const LANGUAGE_LOGO: Partial<Record<LanguageId, string>> = {
  c,
  cpp,
  csharp,
  dart,
  elixir,
  erlang,
  go,
  java,
  javascript,
  kotlin,
  php,
  python,
  python3: python,
  racket,
  ruby,
  rust,
  scala,
  swift,
  typescript,
};
