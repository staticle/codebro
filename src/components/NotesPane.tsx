/** Markdown notes for a problem or lesson, rendered in place while editing. */
import { useAppStore } from '../state/store';
import MarkdownEditor from './MarkdownEditor';

export default function NotesPane({ noteKey }: { noteKey: string }) {
  const note = useAppStore((state) => state.notes[noteKey] ?? '');
  const setNote = useAppStore((state) => state.setNote);

  return (
    <MarkdownEditor
      value={note}
      onChange={(value) => setNote(noteKey, value)}
      placeholder="Write notes in markdown…"
    />
  );
}
