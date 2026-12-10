// Plans can bring the guidance of a task as one long paragraph, which is tiring to read. Each long
// paragraph is shown as a list, one sentence in each item. Text that already has a shape (lists,
// headings, tables, code blocks) stays as it is.

const LONG = 280
const SHAPED = /^\s*([-*+>#|]|\d+[.)]\s)/m

// A sentence ends at ". ", "! " or "? " when a new one starts, but not inside a code, quotes or
// parentheses.
function sentences(text: string) {
  const found: string[] = []
  let start = 0
  let depth = 0
  let code = false
  let quoted = false
  for (let index = 0; index < text.length; index++) {
    const char = text[index]
    if (char === '`') code = !code
    else if (code) continue
    else if (char === '"') quoted = !quoted
    else if (char === '(') depth++
    else if (char === ')') depth = Math.max(depth - 1, 0)
    else if (
      '.!?'.includes(char) &&
      depth === 0 &&
      !quoted &&
      /^\s+[\p{Lu}`]/u.test(text.slice(index + 1, index + 4))
    ) {
      found.push(text.slice(start, index + 1).trim())
      start = index + 1
    }
  }
  found.push(text.slice(start).trim())
  return found.filter(Boolean)
}

export function readableGuidance(guidance: string) {
  if (/^\s*(```|~~~)/m.test(guidance)) return guidance
  return guidance
    .split(/\n\s*\n/)
    .map((block) => {
      if (block.length <= LONG || SHAPED.test(block)) return block
      const parts = sentences(block.replace(/\s*\n\s*/g, ' '))
      return parts.length < 3 ? block : parts.map((part) => `- ${part}`).join('\n')
    })
    .join('\n\n')
}
