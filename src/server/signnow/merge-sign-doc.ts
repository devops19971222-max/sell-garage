import fs from "node:fs";
import path from "node:path";
import AdmZip from "adm-zip";

const TEMPLATE_PATH = path.join(process.cwd(), "src/data/Sign_Doc.docx");

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function textNode(value: string) {
  return `<w:t>${escapeXml(value)}</w:t>`;
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function replaceExactTextNode(xml: string, from: string, to: string) {
  const pattern = new RegExp(
    `<w:t(?: xml:space="preserve")?>${escapeRegex(from)}</w:t>`,
    "g",
  );
  return xml.replace(pattern, textNode(to));
}

function ordinalDay(day: number) {
  const mod100 = day % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${day}th`;
  switch (day % 10) {
    case 1:
      return `${day}st`;
    case 2:
      return `${day}nd`;
    case 3:
      return `${day}rd`;
    default:
      return `${day}th`;
  }
}

export function formatSignDocDate(date = new Date()) {
  const month = date.toLocaleString("en-US", { month: "long" });
  const day = date.getDate();
  const year = date.getFullYear();
  return {
    executedDay: ordinalDay(day),
    executedMonthYear: `${month}, ${year}`,
    dateLine: `${month} ${day}, ${year}`,
  };
}

export function applyCurrentDateToSignDocXml(xml: string, date = new Date()) {
  const values = formatSignDocDate(date);
  let next = xml;

  // "Executed this ____ day of ________, 20__" is split across 3 text runs.
  next = replaceExactTextNode(
    next,
    "Executed this ____ day ",
    `Executed this ${values.executedDay} day `,
  );
  next = replaceExactTextNode(next, "of __", "of ");
  next = replaceExactTextNode(next, "________, 20__", values.executedMonthYear);

  // Fill every signature-block Date line with today's date.
  next = replaceExactTextNode(
    next,
    "Date: _______________________________________",
    `Date: ${values.dateLine}`,
  );

  return next;
}

function resolveTemplatePath() {
  if (fs.existsSync(TEMPLATE_PATH)) {
    return TEMPLATE_PATH;
  }

  throw new Error(
    "Signing template not found. Expected src/data/Sign_Doc.docx in the project.",
  );
}

export function mergeCurrentDateIntoSignDoc(date = new Date()) {
  const zip = new AdmZip(resolveTemplatePath());
  const entry = zip.getEntry("word/document.xml");

  if (!entry) {
    throw new Error("word/document.xml was not found in Sign_Doc.docx.");
  }

  const originalXml = entry.getData().toString("utf8");
  const updatedXml = applyCurrentDateToSignDocXml(originalXml, date);
  zip.updateFile("word/document.xml", Buffer.from(updatedXml, "utf8"));

  return zip.toBuffer();
}
