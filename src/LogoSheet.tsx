import React from 'react';
import {AbsoluteFill} from 'remotion';
import registry from '../assets/logos/registry.json';
import {Logo} from '../templates/Logo';
import {ThemeProvider, useTheme, type ThemeName} from '../templates/theme';

// QA contact sheet: every logo in the library, as it renders in a given theme.
// node scripts/stills.mjs LogoSheet <outDir> --themes=midnight,paper 0
const Sheet: React.FC = () => {
  const t = useTheme();
  const entries = Object.entries(registry as Record<string, {name: string; via: string; file: string | null}>);
  return (
    <AbsoluteFill style={{background: t.bg, padding: 40, fontFamily: t.mono}}>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18}}>
        {entries.map(([id, e]) => (
          <div key={id} style={{height: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, border: `1px solid ${t.line}`, borderRadius: 12}}>
            <Logo name={id} height={56} maxWidth={280} />
            <div style={{fontSize: 16, color: e.file ? t.muted : t.bad}}>
              {id} · {e.via}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const LogoSheet: React.FC<{theme?: ThemeName}> = ({theme = 'midnight'}) => (
  <ThemeProvider name={theme}>
    <Sheet />
  </ThemeProvider>
);
