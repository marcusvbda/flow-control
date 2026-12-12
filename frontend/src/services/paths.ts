// A path as a person reads it: the home folder as "~" (macOS, Linux and Windows).
// The full path stays in the tooltip and in what is copied.
export function shortPath(path: string) {
  return path.replace(/^(\/Users\/[^/]+|\/home\/[^/]+|[A-Za-z]:\\Users\\[^\\]+)(?=[/\\]|$)/, '~')
}
