import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const LIBREOFFICE_CANDIDATES = [
  process.env.LIBREOFFICE_PATH,
  "C:\\Program Files\\LibreOffice\\program\\soffice.exe",
  "C:\\Program Files (x86)\\LibreOffice\\program\\soffice.exe",
  "/usr/bin/libreoffice",
  "/usr/bin/soffice",
  "/Applications/LibreOffice.app/Contents/MacOS/soffice",
  "soffice",
  "libreoffice",
].filter((value): value is string => Boolean(value?.trim()));

async function fileExists(filePath: string) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function resolveLibreOfficePath() {
  for (const candidate of LIBREOFFICE_CANDIDATES) {
    if (!candidate.includes(path.sep) && !candidate.includes("/")) {
      continue;
    }

    if (await fileExists(candidate)) {
      return candidate;
    }
  }

  return null;
}

export class ProposalPreviewUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ProposalPreviewUnavailableError";
  }
}

function gotenbergBasicAuthHeader() {
  const username = process.env.GOTENBERG_API_BASIC_AUTH_USERNAME?.trim();
  const password = process.env.GOTENBERG_API_BASIC_AUTH_PASSWORD;

  if (!username || !password) {
    return undefined;
  }

  return `Basic ${Buffer.from(`${username}:${password}`).toString("base64")}`;
}

async function convertWithGotenberg(docxBuffer: Buffer) {
  const baseUrl = process.env.GOTENBERG_URL?.trim();
  if (!baseUrl) {
    return null;
  }

  const form = new FormData();
  form.append(
    "files",
    new Blob([new Uint8Array(docxBuffer)], {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    }),
    "proposal.docx",
  );

  const headers: Record<string, string> = {};
  const authorization = gotenbergBasicAuthHeader();
  if (authorization) {
    headers.Authorization = authorization;
  }

  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/forms/libreoffice/convert`, {
    method: "POST",
    headers,
    body: form,
    signal: AbortSignal.timeout(120_000),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new ProposalPreviewUnavailableError(
      `PDF conversion service failed (${response.status})${detail ? `: ${detail}` : ""}`,
    );
  }

  return Buffer.from(await response.arrayBuffer());
}

async function convertWithLibreOffice(docxPath: string, outputDir: string) {
  const soffice = await resolveLibreOfficePath();
  if (!soffice) {
    return false;
  }

  try {
    await execFileAsync(
      soffice,
      ["--headless", "--convert-to", "pdf", "--outdir", outputDir, docxPath],
      { timeout: 120_000 },
    );
    return true;
  } catch {
    return false;
  }
}

async function convertWithMicrosoftWord(docxPath: string, pdfPath: string) {
  if (process.platform !== "win32") {
    return false;
  }

  const script = `
$word = $null
$doc = $null
try {
  $word = New-Object -ComObject Word.Application
  $word.Visible = $false
  $doc = $word.Documents.Open(${JSON.stringify(path.resolve(docxPath))})
  $doc.ExportAsFixedFormat(${JSON.stringify(path.resolve(pdfPath))}, 17)
} finally {
  if ($null -ne $doc) {
    $doc.Close($false)
  }
  if ($null -ne $word) {
    $word.Quit()
  }
}
`;

  try {
    await execFileAsync(
      "powershell.exe",
      ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", script],
      { timeout: 120_000 },
    );
  } catch {
    // Word sometimes fails while quitting even after a successful export.
  }

  return fileExists(pdfPath);
}

export async function convertDocxToPdf(docxBuffer: Buffer) {
  try {
    const gotenbergPdf = await convertWithGotenberg(docxBuffer);
    if (gotenbergPdf) {
      return gotenbergPdf;
    }
  } catch (error) {
    if (error instanceof ProposalPreviewUnavailableError) {
      throw error;
    }

    const detail = error instanceof Error ? error.message : "Unknown conversion error";
    throw new ProposalPreviewUnavailableError(
      `Unable to convert the proposal to PDF for preview. (${detail})`,
    );
  }

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "carport-proposal-"));
  const inputPath = path.join(tmpDir, "proposal.docx");
  const outputPath = path.join(tmpDir, "proposal.pdf");

  try {
    await fs.writeFile(inputPath, docxBuffer);

    const convertedWithLibreOffice = await convertWithLibreOffice(inputPath, tmpDir);
    if (!convertedWithLibreOffice) {
      const convertedWithWord = await convertWithMicrosoftWord(inputPath, outputPath);
      if (!convertedWithWord) {
        throw new ProposalPreviewUnavailableError(
          "Proposal preview requires Gotenberg, LibreOffice, or Microsoft Word. Configure GOTENBERG_URL, or download the Word file instead.",
        );
      }
    }

    if (!(await fileExists(outputPath))) {
      throw new ProposalPreviewUnavailableError(
        "Unable to convert the proposal to PDF for preview.",
      );
    }

    return fs.readFile(outputPath);
  } catch (error) {
    if (error instanceof ProposalPreviewUnavailableError) {
      throw error;
    }

    const detail = error instanceof Error ? error.message : "Unknown conversion error";
    throw new ProposalPreviewUnavailableError(
      `Unable to convert the proposal to PDF for preview. (${detail})`,
    );
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => undefined);
  }
}
