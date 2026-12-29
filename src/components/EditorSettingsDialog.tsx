/**
 * The code editor settings dialog: a live preview of the editor on top and
 * the preferences below, applied to every editor through
 * `editorSettingsExtension` while the dialog is open, so the preview and the
 * panel never disagree.
 */
import CloseIcon from '@mui/icons-material/Close';
import {
  Box,
  Dialog,
  IconButton,
  MenuItem,
  Select,
  Switch,
  Tooltip,
  Typography,
} from '@mui/material';
import { useEffect, useRef, type ReactNode } from 'react';
import { Compartment } from '@codemirror/state';
import { createReadOnlyEditor } from '../codemirror/editor';
import { editorSettingsExtension } from '../codemirror/editor-settings';
import { applyLanguageExtensions } from '../codemirror/languages';
import { useEditorSettings, type EditorFontId } from '../state/editor-settings';
import { colors } from '../theme';

const PREVIEW_CODE = `class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        seen = {}
        for i, num in enumerate(nums):
            if target - num in seen:
                return [seen[target - num], i]
            seen[num] = i
        return []
`;

const FONTS: { id: EditorFontId; label: string }[] = [
  { id: 'default', label: 'Default' },
  { id: 'fira', label: 'Fira Code' },
  { id: 'ubuntu', label: 'Ubuntu Mono' },
  { id: 'cascadia', label: 'Cascadia' },
];

const ROW_SX = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 2,
  py: 0.75,
} as const;

const LABEL_SX = { fontSize: 13, color: colors.text } as const;

const SELECT_SX = {
  height: 30,
  minWidth: 120,
  fontSize: 12.5,
  color: colors.text,
  backgroundColor: colors.panelAlt,
  '& .MuiSelect-select': { py: 0.5, px: 1.25 },
  '& .MuiOutlinedInput-notchedOutline': { borderColor: colors.border },
  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: colors.textMuted },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: colors.accent },
} as const;

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box sx={ROW_SX}>
      <Typography sx={LABEL_SX}>{label}</Typography>
      {children}
    </Box>
  );
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange(checked: boolean): void }) {
  return (
    <Row label={label}>
      <Switch
        size="small"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        inputProps={{ 'aria-label': label }}
        sx={{ '& .MuiSwitch-track': { backgroundColor: colors.border } }}
      />
    </Row>
  );
}

function SettingsPreview() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const settings = useEditorSettings();
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    // The Python grammar loads on demand; the preview repaints with it when
    // the chunk arrives.
    const languageCompartment = new Compartment();
    let active = true;
    const view = createReadOnlyEditor(
      host,
      PREVIEW_CODE,
      [languageCompartment.of([]), ...editorSettingsExtension(settings)],
    );
    // The guard drops a late load when a setting changed the preview meanwhile.
    applyLanguageExtensions(view, languageCompartment, 'python', () => active);
    return () => {
      active = false;
      view.destroy();
    };
  }, [settings]);
  return (
    <Box
      ref={hostRef}
      sx={{
        height: 190,
        mb: 1.5,
        overflow: 'hidden',
        border: `1px solid ${colors.border}`,
        borderRadius: 1,
        '& .cm-editor': { height: '100%' },
        '& .cm-scroller': { overflow: 'auto' },
      }}
    />
  );
}

export function EditorSettingsDialog({ open, onClose }: { open: boolean; onClose(): void }) {
  const settings = useEditorSettings();
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <Box sx={{ px: 3, py: 2.5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
          <Typography sx={{ fontSize: 18, fontWeight: 600 }}>Settings</Typography>
          <Tooltip title="Close">
            <IconButton onClick={onClose} aria-label="Close settings" size="small" sx={{ color: colors.textSecondary }}>
              <CloseIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
        </Box>
        <SettingsPreview />
        <Row label="Font">
          <Select
            size="small"
            value={settings.font}
            onChange={(event) => settings.set({ font: event.target.value as EditorFontId })}
            inputProps={{ 'aria-label': 'Editor font' }}
            sx={SELECT_SX}
          >
            {FONTS.map((font) => (
              <MenuItem key={font.id} value={font.id} sx={{ fontSize: 12.5 }}>
                {font.label}
              </MenuItem>
            ))}
          </Select>
        </Row>
        <Row label="Font size">
          <Select
            size="small"
            value={settings.fontSize}
            onChange={(event) => settings.set({ fontSize: event.target.value as number })}
            inputProps={{ 'aria-label': 'Editor font size' }}
            sx={SELECT_SX}
          >
            {[12, 13, 14, 16].map((size) => (
              <MenuItem key={size} value={size} sx={{ fontSize: 12.5 }}>
                {size}px
              </MenuItem>
            ))}
          </Select>
        </Row>
        <Row label="Tab size">
          <Select
            size="small"
            value={settings.tabSize}
            onChange={(event) => settings.set({ tabSize: event.target.value as number })}
            inputProps={{ 'aria-label': 'Tab size' }}
            sx={SELECT_SX}
          >
            {[2, 4, 8].map((size) => (
              <MenuItem key={size} value={size} sx={{ fontSize: 12.5 }}>
                {size} spaces
              </MenuItem>
            ))}
          </Select>
        </Row>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, columnGap: 4 }}>
          <ToggleRow label="Word wrap" checked={settings.wordWrap} onChange={(wordWrap) => settings.set({ wordWrap })} />
          <ToggleRow label="Font ligatures" checked={settings.ligatures} onChange={(ligatures) => settings.set({ ligatures })} />
          <ToggleRow
            label="Relative line numbers"
            checked={settings.relativeLineNumbers}
            onChange={(relativeLineNumbers) => settings.set({ relativeLineNumbers })}
          />
          <ToggleRow
            label="Disable cursor blinking"
            checked={settings.disableCursorBlink}
            onChange={(disableCursorBlink) => settings.set({ disableCursorBlink })}
          />
        </Box>
      </Box>
    </Dialog>
  );
}