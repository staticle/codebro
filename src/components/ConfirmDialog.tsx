/**
 * The confirmation card shared by destructive actions: bold title, one-line
 * hint and a cancel/confirm pair. Extracted from the lesson-exit dialog so
 * every "are you sure" surface looks the same.
 */
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { colors } from '../theme';

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  body,
  cancelLabel,
  confirmLabel,
}: {
  open: boolean;
  onClose(): void;
  onConfirm(): void;
  title: string;
  body: string;
  cancelLabel: string;
  confirmLabel: string;
}) {
  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle sx={{ fontWeight: 800 }}>{title}</DialogTitle>
      <DialogContent sx={{ fontSize: 13, color: colors.textSecondary }}>{body}</DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose}>{cancelLabel}</Button>
        <Button color="error" variant="contained" disableElevation onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}