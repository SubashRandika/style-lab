import 'monaco-editor/features/bracketMatching/register'
import 'monaco-editor/features/caretOperations/register'
import 'monaco-editor/features/clipboard/register'
import 'monaco-editor/features/codicon/register'
import 'monaco-editor/features/comment/register'
import 'monaco-editor/features/cursorUndo/register'
import 'monaco-editor/features/find/register'
import 'monaco-editor/features/hover/register'
import 'monaco-editor/features/indentation/register'
import 'monaco-editor/features/linesOperations/register'
import 'monaco-editor/features/multicursor/register'
import 'monaco-editor/features/snippet/register'
import 'monaco-editor/features/suggest/register'
// Version 0.58 leaves the suggestion list itself out of the file above.
import 'monaco-editor/editor/contrib/suggest/browser/suggestController'
import 'monaco-editor/features/wordOperations/register'
import 'monaco-editor/languages/definitions/css/register'
import 'monaco-editor/languages/definitions/html/register'
import 'monaco-editor/languages/features/css/register'
import 'monaco-editor/languages/features/html/register'
import { editor, languages } from 'monaco-editor/editor'
// @ts-expect-error -- Monaco has no types for this file.
import { language as css } from 'monaco-editor/languages/definitions/css/css'
import { toHex } from '../color'

// Only the parts for editing HTML and CSS (D-08). This file loads when a learner starts editing.

self.MonacoEnvironment = {
  getWorker(_, label) {
    if (label === 'css')
      return new Worker(new URL('./css.worker.ts', import.meta.url), { type: 'module' })
    if (label === 'html')
      return new Worker(new URL('./html.worker.ts', import.meta.url), { type: 'module' })
    return new Worker(new URL('./editor.worker.ts', import.meta.url), { type: 'module' })
  },
}

// Monaco does not colour a declaration whose value starts on the next line, as in grid-template-areas.
languages.setMonarchTokensProvider('css', {
  ...css,
  tokenizer: {
    ...css.tokenizer,
    selectorbody: [
      ['[*_]?@identifier@ws:$', 'attribute.name', '@rulevalue'],
      ...css.tokenizer.selectorbody,
    ],
  },
})

/** Monaco cannot read CSS variables, so the browser resolves each token first. */
function applyTheme(container: HTMLElement) {
  const probe = container.appendChild(document.createElement('span'))
  // For less motion every element has a very short transition, which would still give the last colour.
  probe.style.transition = 'none'
  const token = (name: string) => {
    probe.style.color = `var(--${name})`
    return toHex(getComputedStyle(probe).color)!
  }
  const rule = (name: string, color: string) => ({ token: name, foreground: token(color).slice(1) })
  const scheme = getComputedStyle(container).colorScheme
  const system = matchMedia('(prefers-color-scheme: dark)').matches
  editor.defineTheme('stylelab', {
    base: scheme === 'dark' || (scheme !== 'light' && system) ? 'vs-dark' : 'vs',
    inherit: false,
    rules: [
      rule('', 'fg'),
      rule('comment', 'fg-2'),
      rule('delimiter', 'fg-2'),
      // The same colours as in the code panel. Monaco calls quoted text in HTML a value.
      rule('tag', 'code-name'),
      rule('keyword', 'code-name'),
      rule('metatag', 'code-name'),
      rule('attribute.name', 'code-property'),
      rule('attribute.value', 'code-value'),
      rule('attribute.value.html', 'code-string'),
      rule('string', 'code-string'),
    ],
    colors: {
      'editor.background': token('bg'),
      'editor.foreground': token('fg'),
      'editorLineNumber.foreground': token('fg-2'),
      'editorLineNumber.activeForeground': token('fg'),
      'editorCursor.foreground': token('fg'),
      'editor.selectionBackground': token('surface-2'),
      ...Object.fromEntries(
        [1, 2, 3, 4, 5, 6].map((level) => [
          `editorBracketHighlight.foreground${level}`,
          token('fg-2'),
        ]),
      ),
      'editorBracketMatch.background': token('surface-2'),
      'editorBracketMatch.border': token('control'),
      'editorWidget.background': token('surface-1'),
      'editorWidget.foreground': token('fg'),
      'editorWidget.border': token('line'),
      'editorSuggestWidget.background': token('surface-1'),
      'editorSuggestWidget.foreground': token('fg'),
      'editorSuggestWidget.border': token('line'),
      'editorSuggestWidget.selectedBackground': token('surface-2'),
      'editorSuggestWidget.selectedForeground': token('fg'),
      'editorSuggestWidget.highlightForeground': token('accent'),
      'editorSuggestWidget.focusHighlightForeground': token('accent'),
      'editorHoverWidget.background': token('surface-1'),
      'editorHoverWidget.foreground': token('fg'),
      'editorHoverWidget.border': token('line'),
      'input.background': token('bg'),
      'input.foreground': token('fg'),
      'input.border': token('control'),
      focusBorder: token('accent'),
      'editorError.foreground': token('error'),
      'editorWarning.foreground': token('warning'),
    },
  })
  probe.remove()
  editor.setTheme('stylelab')
}

const LF = 1

/** Keeps one text in step with an editor. The text belongs to the experiment, not to the editor. */
export function createEditor(
  container: HTMLElement,
  options: { language: 'css' | 'html'; value: string; onChange: (value: string) => void },
) {
  applyTheme(container)
  const code = editor.create(container, {
    value: options.value,
    language: options.language,
    ariaLabel: options.language.toUpperCase(),
    // Tab leaves the editor, as it does everywhere else, so the keyboard is never caught.
    tabFocusMode: true,
    // Typing "<" over selected text would wrap it in "<>" instead of replacing it.
    autoSurround: 'never',
    tabSize: 2,
    fontFamily: getComputedStyle(container).fontFamily,
    fontSize: 14,
    lineHeight: 21,
    lineNumbersMinChars: 3,
    minimap: { enabled: false },
    guides: { indentation: false },
    scrollBeyondLastLine: false,
    overviewRulerLanes: 0,
    renderLineHighlight: 'none',
    wordWrap: 'on',
    contextmenu: false,
    automaticLayout: true,
    fixedOverflowWidgets: true,
    padding: { top: 8, bottom: 8 },
    scrollbar: { alwaysConsumeMouseWheel: false },
  })
  const model = code.getModel()!
  const read = () => model.getValue(LF as editor.EndOfLinePreference)

  const fit = () => {
    container.style.height = `${Math.min(400, Math.max(120, code.getContentHeight()))}px`
  }
  fit()
  code.onDidContentSizeChange(fit)
  let updating = false
  code.onDidChangeModelContent(() => {
    if (!updating) options.onChange(read())
  })

  const retheme = () => applyTheme(container)
  const system = matchMedia('(prefers-color-scheme: dark)')
  system.addEventListener('change', retheme)
  const chosen = new MutationObserver(retheme)
  chosen.observe(document.documentElement, { attributeFilter: ['data-theme'] })

  return {
    focus: () => code.focus(),
    /** Follows a change made elsewhere, for example with a control. */
    update(value: string) {
      if (value === read()) return
      updating = true
      model.pushEditOperations([], [{ range: model.getFullModelRange(), text: value }], () => null)
      updating = false
    },
    dispose() {
      system.removeEventListener('change', retheme)
      chosen.disconnect()
      code.dispose()
      model.dispose()
    },
  }
}
