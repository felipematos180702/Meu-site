import { GOOGLE_SHEETS_CSV_URL } from '../config/siteConfig';

export interface OrcamentoData {
  slug: string;
  nome_cliente: string;
  tipo_site: string;
  preco_base: string;
  hospedagem_configuracao: string;
  dominio_opcional: string;
  configuracao_dominio: string;
  preco_total: string;
  condicoes_pagamento: string;
  prazo: string;
  garantia: string;
  validade_proposta: string;
  status: string;
  itens_inclusos: string[];
  observacoes: string;
  link_orcamento: string;
}

/**
 * Parses an RFC-4180 compliant CSV string into a matrix of cells.
 * Handles quoted fields with commas, escaped quotes (""), CRLF/LF, and BOM.
 */
export function parseCsvMatrix(csvText: string): string[][] {
  const cleanText = csvText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < cleanText.length; i++) {
    const char = cleanText[i];
    const nextChar = cleanText[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        currentField += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentField += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        currentRow.push(currentField.trim());
        currentField = '';
      } else if (char === '\r' && nextChar === '\n') {
        currentRow.push(currentField.trim());
        if (currentRow.some((cell) => cell !== '')) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentField = '';
        i++;
      } else if (char === '\n' || char === '\r') {
        currentRow.push(currentField.trim());
        if (currentRow.some((cell) => cell !== '')) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentField = '';
      } else {
        currentField += char;
      }
    }
  }

  if (currentField !== '' || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((cell) => cell !== '')) {
      rows.push(currentRow);
    }
  }

  return rows;
}

export function parseBrlToNumber(value: string): number {
  if (!value) return 0;
  const cleaned = value
    .replace(/R\$/gi, '')
    .replace(/\s+/g, '')
    .replace(/\./g, '')
    .replace(',', '.');
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatBrl(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

function normalizeHeader(header: string): string {
  return header
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '_');
}

function splitIncludedItems(raw: string): string[] {
  if (!raw) return [];
  return raw
    .split(/[;\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function parseOrcamentosCsv(csvText: string): OrcamentoData[] {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length < 2) return [];

  const headers = matrix[0].map(normalizeHeader);
  const results: OrcamentoData[] = [];

  for (let rowIndex = 1; rowIndex < matrix.length; rowIndex++) {
    const row = matrix[rowIndex];
    const record: Record<string, string> = {};

    headers.forEach((header, colIndex) => {
      record[header] = (row[colIndex] ?? '').trim();
    });

    const slug = (record.slug || '').trim().toLowerCase();
    if (!slug) continue;

    results.push({
      slug,
      nome_cliente: record.nome_cliente || 'Cliente',
      tipo_site: record.tipo_site || 'Projeto Web Personalizado',
      preco_base: record.preco_base || 'R$ 0,00',
      hospedagem_configuracao: record.hospedagem_configuracao || 'R$ 0,00',
      dominio_opcional: record.dominio_opcional || 'R$ 0,00',
      configuracao_dominio: record.configuracao_dominio || 'R$ 0,00',
      preco_total: record.preco_total || record.preco_base || 'R$ 0,00',
      condicoes_pagamento:
        record.condicoes_pagamento || '50% de entrada + 50% na entrega',
      prazo: record.prazo || 'A combinar',
      garantia: record.garantia || '30 dias após a entrega',
      validade_proposta: record.validade_proposta || '',
      status: record.status || 'Pendente',
      itens_inclusos: splitIncludedItems(record.itens_inclusos || ''),
      observacoes: record.observacoes || '',
      link_orcamento: record.link_orcamento || '',
    });
  }

  return results;
}

export async function fetchOrcamentoBySlug(
  slug: string
): Promise<OrcamentoData | null> {
  const normalizedTarget = decodeURIComponent(slug).trim().toLowerCase();
  if (!normalizedTarget) return null;

  const response = await fetch(GOOGLE_SHEETS_CSV_URL, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Falha ao carregar proposta (${response.status})`);
  }

  const csvText = await response.text();
  const orcamentos = parseOrcamentosCsv(csvText);

  return orcamentos.find((item) => item.slug === normalizedTarget) ?? null;
}

export function isProposalExpired(validade: string): boolean {
  if (!validade) return false;
  const match = validade.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return false;
  const day = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10) - 1;
  const year = Number.parseInt(match[3], 10);
  const expiry = new Date(year, month, day, 23, 59, 59, 999);
  return Date.now() > expiry.getTime();
}
