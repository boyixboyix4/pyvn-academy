import { useEffect, useRef } from 'react';
import { basicSetup, EditorView } from 'codemirror';
import {
  Compartment,
  EditorState,
  Prec,
  StateEffect,
  StateField,
  type Extension,
} from '@codemirror/state';
import { Decoration, keymap, type DecorationSet } from '@codemirror/view';
import { indentWithTab } from '@codemirror/commands';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { python } from '@codemirror/lang-python';
import { oneDark } from '@codemirror/theme-one-dark';
import { tags } from '@lezer/highlight';
import type { ThemeMode } from '../hooks/useTheme';

const setGuidedHighlightEffect = StateEffect.define<number | null>();

function buildGuidedLineDecoration(
  state: EditorState,
  lineNumber: number | null,
): DecorationSet {
  if (lineNumber === null || lineNumber < 1 || lineNumber > state.doc.lines) {
    return Decoration.none;
  }
  const line = state.doc.line(lineNumber);
  return Decoration.set([
    Decoration.line({ class: 'cm-guided-focus-line' }).range(line.from),
  ]);
}

const guidedHighlightField = StateField.define<DecorationSet>({
  create() {
    return Decoration.none;
  },
  update(decorations, tr) {
    for (const effect of tr.effects) {
      if (effect.is(setGuidedHighlightEffect)) {
        return buildGuidedLineDecoration(tr.state, effect.value);
      }
    }
    return decorations.map(tr.changes);
  },
  provide: (field) => EditorView.decorations.from(field),
});

export interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  onRunShortcut?: () => void;
  onGradeShortcut?: () => void;
  readOnly?: boolean;
  theme?: ThemeMode;
  focusNonce?: number;
  highlightLine?: number | null;
}

const colabDarkExtension: Extension = [
  oneDark,
  syntaxHighlighting(
    HighlightStyle.define([
      {
        tag: [tags.comment, tags.lineComment, tags.blockComment],
        color: '#8B949E',
        fontStyle: 'italic',
      },
    ]),
  ),
  EditorView.theme(
    {
      '&': {
        backgroundColor: '#1E1E1E',
        color: '#E8EAED',
      },
      '.cm-gutters': {
        backgroundColor: '#1E1E1E',
        color: '#6E747B',
        borderRight: '1px solid rgba(255, 255, 255, 0.08)',
      },
      '.cm-activeLine': {
        backgroundColor: 'rgba(255, 255, 255, 0.04)',
      },
      '.cm-activeLineGutter': {
        backgroundColor: 'rgba(255, 255, 255, 0.06)',
        color: '#E8EAED',
      },
    },
    { dark: true },
  ),
];

const colabLightExtension: Extension = EditorView.theme(
  {
    '&': {
      backgroundColor: '#F7F8FA',
      color: '#202124',
    },
    '.cm-content': {
      caretColor: '#1A73E8',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: '#1A73E8',
    },
    '.cm-gutters': {
      backgroundColor: '#F1F3F4',
      color: '#80868B',
      borderRight: '1px solid #DADCE0',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(26, 115, 232, 0.06)',
    },
    '.cm-activeLineGutter': {
      backgroundColor: '#E8EAED',
      color: '#202124',
    },
    '&.cm-focused .cm-selectionBackground, ::selection': {
      backgroundColor: 'rgba(26, 115, 232, 0.20)',
    },
  },
  { dark: false },
);

export function CodeEditor({
  value,
  onChange,
  onRunShortcut,
  onGradeShortcut,
  readOnly = false,
  theme = 'dark',
  focusNonce = 0,
  highlightLine = null,
}: CodeEditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const themeCompartmentRef = useRef<Compartment>(new Compartment());
  const highlightLineRef = useRef<number | null>(highlightLine);
  const onChangeRef = useRef(onChange);
  const onRunShortcutRef = useRef(onRunShortcut);
  const onGradeShortcutRef = useRef(onGradeShortcut);
  const isSyncingExternalRef = useRef<boolean>(false);

  highlightLineRef.current = highlightLine;
  onChangeRef.current = onChange;
  onRunShortcutRef.current = onRunShortcut;
  onGradeShortcutRef.current = onGradeShortcut;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const themeCompartment = themeCompartmentRef.current;

    const state = EditorState.create({
      doc: value,
      extensions: [
        basicSetup,
        python(),
        EditorView.lineWrapping,
        guidedHighlightField,
        themeCompartment.of(
          theme === 'light' ? colabLightExtension : colabDarkExtension,
        ),
        Prec.highest(
          keymap.of([
            {
              key: 'Mod-Shift-Enter',
              run: () => {
                if (onGradeShortcutRef.current) {
                  onGradeShortcutRef.current();
                  return true;
                }
                return false;
              },
            },
            {
              key: 'Mod-Enter',
              run: () => {
                if (onRunShortcutRef.current) {
                  onRunShortcutRef.current();
                  return true;
                }
                return false;
              },
            },
          ]),
        ),
        keymap.of([indentWithTab]),
        EditorView.contentAttributes.of({
          'aria-label': 'Trình soạn thảo mã Python 3.14',
        }),
        EditorState.readOnly.of(readOnly),
        EditorView.theme({
          '&': {
            height: '100%',
            fontSize: '13.5px',
          },
          '.cm-scroller': {
            overflow: 'auto',
            lineHeight: '1.6',
            fontFamily:
              '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
          },
        }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged && !isSyncingExternalRef.current) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({
      state,
      parent: container,
    });
    if (highlightLineRef.current !== null) {
      view.dispatch({
        effects: setGuidedHighlightEffect.of(highlightLineRef.current),
      });
    }
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // Intentionally initialize CodeMirror once per readOnly; external value and theme sync below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readOnly]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: themeCompartmentRef.current.reconfigure(
        theme === 'light' ? colabLightExtension : colabDarkExtension,
      ),
    });
  }, [theme]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const currentDoc = view.state.doc.toString();
    if (currentDoc !== value) {
      isSyncingExternalRef.current = true;
      try {
        view.dispatch({
          changes: { from: 0, to: currentDoc.length, insert: value },
          effects: setGuidedHighlightEffect.of(highlightLineRef.current),
        });
      } finally {
        isSyncingExternalRef.current = false;
      }
    }
  }, [value]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: setGuidedHighlightEffect.of(highlightLine),
    });
  }, [highlightLine]);

  useEffect(() => {
    if (focusNonce > 0) {
      viewRef.current?.focus();
    }
  }, [focusNonce]);

  return (
    <div
      ref={containerRef}
      data-testid="code-editor"
      className="h-full min-h-[160px] w-full overflow-hidden bg-[var(--bg-code)]"
    />
  );
}
