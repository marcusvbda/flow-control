// A line of the markdown to show in the card, without its marks: the first one that is not a
// title ("## Goal"), or the first title if there is nothing else.
export function summary(markdown: string): string {
  const lines = markdown.split('\n').filter((text) => /\w/.test(text))
  const line = lines.find((text) => !/^\s*#/.test(text)) ?? lines[0] ?? ''
  return line.replace(/^\s*(#{1,6}|[-*+>]|\d+\.)\s+/, '').replace(/[*_`]/g, '')
}
