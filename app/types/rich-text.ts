/** Inline text with links and highlighted terms, rendered in order by <RichText>. A `\n` in a string starts a new line where the container uses whitespace-pre-line. */
export type RichTextPart = string | { label: string, to: string } | { term: string }
