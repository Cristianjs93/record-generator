import * as XLSX from 'xlsx';
import { createModuleLogger } from '../../../utils/logger.factory';

const logger = createModuleLogger('file-parser');

export function parseFileToText(buffer: Buffer, contentType: string, filename: string): string {
  const isExcel =
    contentType.includes('spreadsheet') ||
    contentType.includes('excel') ||
    filename.endsWith('.xlsx') ||
    filename.endsWith('.xls');

  if (isExcel) {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const csv = XLSX.utils.sheet_to_csv(firstSheet);
    logger.debug('Excel parsed to CSV text', { filename, rows: csv.split('\n').length });
    return csv;
  }

  return buffer.toString('utf-8');
}
