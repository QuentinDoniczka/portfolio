type JsonLdProps = {
  data: Record<string, unknown>;
};

/** Escaping `<` keeps a payload containing `</script>` from breaking out of the tag. */
function serialize(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function JsonLd({ data }: JsonLdProps) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialize(data) }} />
  );
}
