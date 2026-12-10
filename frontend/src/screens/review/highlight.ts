// A light coloring of one line of code: comments, texts, numbers, keywords, types and calls. It
// does not know the languages well, only enough to make a diff easier to read.

export interface Token {
  text: string
  style: string
}

const KEYWORDS = new Set(
  (
    'abstract and as async await break case catch class const continue def default defer del do ' +
    'elif else enum except export extends false False final finally fn for from func function go ' +
    'if impl implements import in instanceof interface is lambda let match mod mut new nil None ' +
    'not null or package pass private protected pub public raise readonly return self static ' +
    'struct super switch this throw trait true True try type typeof undefined use var void ' +
    'while with yield'
  ).split(' '),
)

// Which marks start a comment that goes to the end of the line, by the kind of file.
function commentStart(path: string) {
  if (/\.(py|sh|bash|zsh|rb|ya?ml|toml|env|ini|conf|r)$|Dockerfile$|\.gitignore$/i.test(path)) {
    return '#'
  }
  if (/\.(md|mdx|txt|json|csv|lock)$/i.test(path)) return ''
  if (/\.(sql|lua|hs)$/i.test(path)) return '--'
  return '//'
}

export function highlight(line: string, path: string): Token[] {
  const comment = commentStart(path)
  // Plain text: nothing in it is code.
  if (/\.(md|mdx|txt|csv)$/i.test(path)) return [{ text: line, style: '' }]
  // A line that is only part of a block comment.
  if (comment === '//' && /^\s*(\/\*|\*(\s|\/|$))/.test(line)) {
    return [{ text: line, style: 'text-emerald-300/70 italic' }]
  }
  const mark = comment ? `|${comment === '//' ? '\\/\\/|\\/\\*' : comment}.*` : ''
  const pattern = new RegExp(
    `("(?:\\\\.|[^"\\\\])*"?|'(?:\\\\.|[^'\\\\])*'?|\`(?:\\\\.|[^\`\\\\])*\`?${mark})|(\\b\\d[\\d_.]*\\b)|([A-Za-z_$][\\w$]*)(?=(\\s*\\()?)`,
    'g',
  )
  const tokens: Token[] = []
  let end = 0
  for (const match of line.matchAll(pattern)) {
    const [text, quoted, number, word, called] = match
    let style = ''
    if (quoted) {
      style = /^["'`]/.test(quoted) ? 'text-amber-300' : 'text-emerald-300/70 italic'
    } else if (number) style = 'text-sky-300'
    else if (KEYWORDS.has(word)) style = 'text-pink-400'
    else if (/^[A-Z]/.test(word)) style = 'text-sky-300'
    else if (called !== undefined) style = 'text-violet-300'
    if (!style) continue
    if (match.index > end) tokens.push({ text: line.slice(end, match.index), style: '' })
    tokens.push({ text, style })
    end = match.index + text.length
  }
  if (end < line.length) tokens.push({ text: line.slice(end), style: '' })
  return tokens
}
