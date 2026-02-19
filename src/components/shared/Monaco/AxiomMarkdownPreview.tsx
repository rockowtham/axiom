import React, { useState, useEffect } from 'react'
import { marked } from 'marked'
import hljs from 'highlight.js'

marked.setOptions({
  gfm: true,
  breaks: true,
})
if (typeof hljs !== 'undefined') {
  marked.setOptions({
    highlight: (code, lang) => {
      if (lang && hljs.getLanguage(lang)) {
        try {
          return hljs.highlight(code, { language: lang }).value
        } catch {
          //
        }
      }
      return hljs.highlightAuto(code).value
    },
  })
}

export function AxiomMarkdownPreview({ content, title }: { content: string; title: string }) {
  const [html, setHtml] = useState('')

  useEffect(() => {
    const out = marked(content ?? '')
    if (typeof out === 'string') {
      const result = out.replace(
        /\[\[([^\]]+)\]\]/g,
        (_, note) => `<a class="axiom-wikilink" data-note="${note}">${note}</a>`
      )
      setHtml(result)
    } else {
      ;(out as Promise<string>).then((s) => {
        const result = s.replace(
          /\[\[([^\]]+)\]\]/g,
          (_, note) => `<a class="axiom-wikilink" data-note="${note}">${note}</a>`
        )
        setHtml(result)
      })
    }
  }, [content])

  if (typeof html !== 'string') return null
  return (
    <div
      className="axiom-md-preview-content prose"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
