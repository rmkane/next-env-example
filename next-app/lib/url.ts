/** Whether `value` is an absolute http(s) URL. */
export function isHttpUrl(value: string): boolean {
  // Parsing alone is too lenient: "localhost:8080" parses with scheme "localhost:".
  const protocol = URL.parse(value)?.protocol;

  return protocol === "http:" || protocol === "https:";
}
