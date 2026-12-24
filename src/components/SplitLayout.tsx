import { Box } from '@mui/material';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { colors } from '../theme';

export interface SplitLayoutProps {
  left: ReactNode;
  rightTop: ReactNode;
  rightBottom: ReactNode;
}

const HANDLE_STYLE: Record<'x' | 'y', CSSProperties> = {
  x: {
    position: 'relative',
    zIndex: 3,
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 6,
    height: '100%',
    cursor: 'col-resize',
  },
  y: {
    position: 'relative',
    zIndex: 3,
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: 6,
    cursor: 'row-resize',
  },
};

const DIVIDER_SX = {
  x: { position: 'absolute', top: 0, bottom: 0, left: '50%', width: '1px', transform: 'translateX(-50%)' },
  y: { position: 'absolute', left: 0, right: 0, top: '50%', height: '1px', transform: 'translateY(-50%)' },
} as const;

const GRIP_SX = {
  x: { position: 'relative', zIndex: 1, borderRadius: '999px', width: 3, height: 22 },
  y: { position: 'relative', zIndex: 1, borderRadius: '999px', width: 22, height: 3 },
} as const;

export function ResizeHandle({ axis }: { axis: 'x' | 'y' }) {
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const active = hovered || dragging;

  return (
    <PanelResizeHandle
      onDragging={setDragging}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={HANDLE_STYLE[axis]}
    >
      <Box
        sx={{
          ...DIVIDER_SX[axis],
          backgroundColor: active ? colors.accent : colors.border,
          transition: 'background-color 120ms ease',
        }}
      />
      <Box
        sx={{
          ...GRIP_SX[axis],
          backgroundColor: active ? colors.accent : colors.textMuted,
          transition: 'background-color 120ms ease',
        }}
      />
    </PanelResizeHandle>
  );
}

function WorkspacePanels(props: Omit<SplitLayoutProps, 'left'>) {
  return (
    <PanelGroup direction="vertical" autoSaveId="codebro-workspace-split" style={{ height: '100%' }}>
      <Panel id="code-panel" order={1} defaultSize={62} minSize={25} style={{ overflow: 'hidden' }}>
        {props.rightTop}
      </Panel>

      <ResizeHandle axis="y" />

      <Panel id="test-panel" order={2} defaultSize={38} minSize={20} style={{ overflow: 'hidden' }}>
        {props.rightBottom}
      </Panel>
    </PanelGroup>
  );
}

export default function SplitLayout(props: SplitLayoutProps) {
  return (
    <Box sx={{ height: '100%', width: '100%', display: 'flex', overflow: 'hidden' }}>
      <PanelGroup
        direction="horizontal"
        autoSaveId="codebro-main-split"
        style={{ height: '100%', width: '100%' }}
      >
        <Panel id="problem-panel" order={1} defaultSize={50} minSize={28} style={{ overflow: 'hidden' }}>
          {props.left}
        </Panel>

        <ResizeHandle axis="x" />

        <Panel id="workspace-panel" order={2} minSize={35} style={{ overflow: 'hidden' }}>
          <WorkspacePanels rightTop={props.rightTop} rightBottom={props.rightBottom} />
        </Panel>
      </PanelGroup>
    </Box>
  );
}
