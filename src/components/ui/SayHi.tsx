/** Highlights the first "hi" in a line, the same way the name does. */
export function SayHi({ text }: { text: string }) {
  const at = text.search(/\bhi\b/i);
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className="mark">{text.slice(at, at + 2)}</mark>
      {text.slice(at + 2)}
    </>
  );
}
