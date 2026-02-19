import type * as Monaco from 'monaco-editor'

/** Helper to get minimap options for Monaco. */
export function getMinimapOptions(
  enabled: boolean
): Monaco.editor.IStandaloneEditorConstructionOptions['minimap'] {
  return {
    enabled,
    scale: 1,
    showSlider: 'mouseover',
    renderCharacters: true,
    maxColumn: 80,
  }
}
