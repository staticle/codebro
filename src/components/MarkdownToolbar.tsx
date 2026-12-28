/** Formatting toolbar above the markdown notes editor. */
import CodeIcon from '@mui/icons-material/Code';
import DataObjectIcon from '@mui/icons-material/DataObject';
import EditIcon from '@mui/icons-material/Edit';
import FormatBoldIcon from '@mui/icons-material/FormatBold';
import FormatItalicIcon from '@mui/icons-material/FormatItalic';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import LinkIcon from '@mui/icons-material/Link';
import StrikethroughSIcon from '@mui/icons-material/StrikethroughS';
import TitleIcon from '@mui/icons-material/Title';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { Box, Divider, IconButton, Tooltip } from '@mui/material';
import {
  addLink,
  toggleBold,
  toggleBulletList,
  toggleCode,
  toggleHeading,
  toggleInlineCode,
  toggleItalic,
  toggleOrderedList,
  toggleQuote,
  toggleStrike,
  type MarkdownCommand,
} from '../codemirror/markdown-commands';
import { colors } from '../theme';

export interface MarkdownToolbarProps {
  run(command: MarkdownCommand): void;
  /** True while the rendered preview replaces the source. */
  preview: boolean;
  onTogglePreview(): void;
}

interface ToolbarItem {
  label: string;
  shortcut: string;
  icon: typeof FormatBoldIcon;
  command: MarkdownCommand;
}

const inlineItems: ToolbarItem[] = [
  { label: 'Bold', shortcut: 'Ctrl/⌘+B', icon: FormatBoldIcon, command: toggleBold },
  { label: 'Italic', shortcut: 'Ctrl/⌘+I', icon: FormatItalicIcon, command: toggleItalic },
  { label: 'Strikethrough', shortcut: 'Ctrl/⌘+Shift+X', icon: StrikethroughSIcon, command: toggleStrike },
  { label: 'Inline code', shortcut: 'Ctrl/⌘+E', icon: CodeIcon, command: toggleInlineCode },
];

const blockItems: ToolbarItem[] = [
  { label: 'Heading', shortcut: '', icon: TitleIcon, command: toggleHeading },
  { label: 'Quote', shortcut: '', icon: FormatQuoteIcon, command: toggleQuote },
  { label: 'Bullet list', shortcut: '', icon: FormatListBulletedIcon, command: toggleBulletList },
  { label: 'Numbered list', shortcut: '', icon: FormatListNumberedIcon, command: toggleOrderedList },
  { label: 'Code block', shortcut: '', icon: DataObjectIcon, command: toggleCode },
];

const linkItem: ToolbarItem = {
  label: 'Link',
  shortcut: 'Ctrl/⌘+K',
  icon: LinkIcon,
  command: addLink,
};

// Static styles live at module scope: the toolbar re-renders on the preview
// toggle, and inline `sx` literals would re-serialize through emotion on every
// one of those renders for no reason.
const TOOLBAR_SX = {
  display: 'flex',
  alignItems: 'center',
  gap: 0.25,
  px: 0.75,
  py: 0.25,
  flexShrink: 0,
  borderBottom: `1px solid ${colors.borderSubtle}`,
  backgroundColor: colors.editor,
} as const;
const BUTTON_SX = {
  color: colors.textSecondary,
  '&:hover': { color: colors.text, backgroundColor: colors.hover },
} as const;
const ACTIVE_BUTTON_SX = {
  color: colors.accent,
  '&:hover': { color: colors.text, backgroundColor: colors.hover },
} as const;
const ICON_SX = { fontSize: 17 } as const;
const DIVIDER_SX = { mx: 0.5, my: 0.5 } as const;
const SPACER_SX = { flex: 1 } as const;

function ToolbarButton({
  item,
  run,
  disabled = false,
}: {
  item: ToolbarItem;
  run(command: MarkdownCommand): void;
  disabled?: boolean;
}) {
  const Icon = item.icon;
  return (
    <Tooltip
      title={item.shortcut ? `${item.label} (${item.shortcut})` : item.label}
      placement="top"
      enterDelay={400}
    >
      <span>
        <IconButton
          size="small"
          aria-label={item.label}
          disabled={disabled}
          onClick={() => run(item.command)}
          sx={BUTTON_SX}
        >
          <Icon sx={ICON_SX} />
        </IconButton>
      </span>
    </Tooltip>
  );
}

export default function MarkdownToolbar({ run, preview, onTogglePreview }: MarkdownToolbarProps) {
  return (
    <Box role="toolbar" aria-label="Markdown formatting" sx={TOOLBAR_SX}>
      {inlineItems.map((item) => (
        <ToolbarButton key={item.label} item={item} run={run} disabled={preview} />
      ))}
      <Divider orientation="vertical" flexItem sx={DIVIDER_SX} />
      {blockItems.map((item) => (
        <ToolbarButton key={item.label} item={item} run={run} disabled={preview} />
      ))}
      <Divider orientation="vertical" flexItem sx={DIVIDER_SX} />
      <ToolbarButton item={linkItem} run={run} disabled={preview} />
      <Box sx={SPACER_SX} />
      <Tooltip
        title={preview ? 'Edit markdown' : 'Preview rendered markdown'}
        placement="top"
        enterDelay={400}
      >
        <IconButton
          size="small"
          aria-label={preview ? 'Edit' : 'Preview'}
          aria-pressed={preview}
          onClick={onTogglePreview}
          sx={preview ? ACTIVE_BUTTON_SX : BUTTON_SX}
        >
          {preview ? <EditIcon sx={ICON_SX} /> : <VisibilityIcon sx={ICON_SX} />}
        </IconButton>
      </Tooltip>
    </Box>
  );
}
