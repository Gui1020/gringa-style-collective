/** Quote every cell and keep spreadsheet formula prefixes literal. */
export function csvCell(value: string): string {
  const literal = /^[\s\u0000-\u001f\u007f]*[=+\-@]/u.test(value) || /^[\t\r\n]/u.test(value)
    ? `'${value}`
    : value;
  return `"${literal.replace(/"/g, '""')}"`;
}

export function newsletterCsv(subscribers: readonly { email: string; created_at: string }[]): string {
  return [
    ["email", "data"],
    ...subscribers.map((subscriber) => [subscriber.email, subscriber.created_at]),
  ].map((row) => row.map(csvCell).join(",")).join("\r\n");
}