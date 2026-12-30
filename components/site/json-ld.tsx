/** Structured data for search engines. Nobody sees it. */
export function JsonLd({ data }: { data: object }) {
  // A "<" could end the script early.
  const json = JSON.stringify(data).replaceAll("<", "\\u003c")
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  )
}
