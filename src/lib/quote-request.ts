export type QuoteRequestInput = {
  schoolName: string;
  shopName: string;
  shopEmail: string | null;
  deviceType: string;
  brand: string;
  model: string;
  condition: string;
  quantity: number;
  estimate: number;
  wiped: boolean;
  attestedBy: string;
  approvedBy: string;
};

/** A shop-facing summary. Serial numbers are not part of this record. */
export function quoteRequestLines(input: QuoteRequestInput): string[] {
  const name = [input.brand, input.model].filter(Boolean).join(" ") || input.deviceType;
  return [
    `${input.schoolName} is asking ${input.shopName} to quote a batch of retired school devices.`,
    `${input.quantity} × ${name}`,
    `Condition: ${input.condition}`,
    `Our estimate, not your price: $${input.estimate}`,
    input.wiped
      ? `Wipe attestation: student accounts removed${input.attestedBy ? ` (${input.attestedBy})` : ""}.`
      : "Wipe attestation: not confirmed.",
    input.approvedBy ? `Disposition approved by ${input.approvedBy}.` : "Disposition approver: not recorded.",
    "Please reply with your price, pickup fee, and whether you can collect the batch.",
    "This message does not include serial numbers.",
  ];
}

export function quoteRequestText(input: QuoteRequestInput): string {
  return quoteRequestLines(input).join("\n");
}

export function quoteMailto(input: QuoteRequestInput): string | null {
  const email = input.shopEmail?.trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  const subject = encodeURIComponent(`Quote request from ${input.schoolName}`);
  const body = encodeURIComponent(quoteRequestText(input));
  return `mailto:${email}?subject=${subject}&body=${body}`;
}

function pdfEscape(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

/** A one-page PDF the staff member can attach or hand to a shop or the district. */
export function textPdf(title: string, lines: string[]): string {
  const body = ["BT", "/F1 16 Tf", "50 760 Td", `(${pdfEscape(title)}) Tj`, "/F1 11 Tf", "16 TL"];
  for (const line of lines) {
    const chunk = line.replace(/\s+/g, " ").slice(0, 95);
    body.push("T*", `(${pdfEscape(chunk)}) Tj`);
  }
  body.push("ET");
  const stream = body.join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (const offset of offsets.slice(1)) {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return pdf;
}

export function downloadPdf(filename: string, pdf: string) {
  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
