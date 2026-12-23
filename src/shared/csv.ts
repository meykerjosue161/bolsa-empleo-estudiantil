export type CsvRow = Record<string, string>;

function escapeCell(value: string): string {
    const needsQuotes =
        value.includes(',') || value.includes('"') || value.includes('\n') || value.includes('\r');
    if (!needsQuotes) {
        return value;
    }
    return `"${value.replaceAll('"', '""')}"`;
}

export function serializeCsv(
    headers: string[],
    rows: Array<Record<string, string | number | boolean | null | undefined>>,
): string {
    const headerLine = headers.map(escapeCell).join(',');
    const dataLines = rows.map((row) =>
        headers
            .map((header) => {
                const raw = row[header];
                return escapeCell(raw === null || raw === undefined ? '' : String(raw));
            })
            .join(','),
    );
    return [headerLine, ...dataLines].join('\n');
}

export function parseCsv(content: string): CsvRow[] {
    const rows: string[][] = [];
    let currentRow: string[] = [];
    let currentCell = '';
    let inQuotes = false;

    for (let i = 0; i < content.length; i += 1) {
        const ch = content[i];
        const next = content[i + 1];

        if (inQuotes) {
            if (ch === '"' && next === '"') {
                currentCell += '"';
                i += 1;
            } else if (ch === '"') {
                inQuotes = false;
            } else {
                currentCell += ch;
            }
            continue;
        }

        if (ch === '"') {
            inQuotes = true;
        } else if (ch === ',') {
            currentRow.push(currentCell);
            currentCell = '';
        } else if (ch === '\r' && next === '\n') {
            currentRow.push(currentCell);
            rows.push(currentRow);
            currentRow = [];
            currentCell = '';
            i += 1;
        } else if (ch === '\n' || ch === '\r') {
            currentRow.push(currentCell);
            rows.push(currentRow);
            currentRow = [];
            currentCell = '';
        } else {
            currentCell += ch;
        }
    }

    if (currentCell.length > 0 || currentRow.length > 0) {
        currentRow.push(currentCell);
        rows.push(currentRow);
    }

    const nonEmptyRows = rows.filter((r) => r.some((cell) => cell.trim() !== ''));
    if (nonEmptyRows.length < 2) {
        return [];
    }

    const headers = nonEmptyRows[0].map((h) => h.trim());
    return nonEmptyRows.slice(1).map((values) => {
        const record: CsvRow = {};
        for (let i = 0; i < headers.length; i += 1) {
            record[headers[i]] = values[i] ?? '';
        }
        return record;
    });
}