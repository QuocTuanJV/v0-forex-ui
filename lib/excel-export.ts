import type { Trade, TradeResult } from './types'

export const EXPORT_LIMIT = 250

export class ExportLimitError extends Error {}

const RESULT_FILL: Record<TradeResult, { fill: string; font: string }> = {
  TP: { fill: 'FFE2F0D9', font: 'FF276221' },
  SL: { fill: 'FFFCE4D6', font: 'FF9C0006' },
  BE: { fill: 'FFE7E6E6', font: 'FF595959' },
}

export async function exportClosedTrades(trades: Trade[], projectName: (id: string) => string, fileTag: string) {
  if (trades.length > EXPORT_LIMIT) throw new ExportLimitError()

  const { default: ExcelJS } = await import('exceljs')
  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet('Closed Trades', { views: [{ state: 'frozen', ySplit: 1 }] })

  ws.columns = [
    { header: 'Trade ID', key: 'id', width: 22 },
    { header: 'Trade Code', key: 'code', width: 24 },
    { header: 'Project', key: 'project', width: 28 },
    { header: 'Symbol', key: 'symbol', width: 10 },
    { header: 'Direction', key: 'direction', width: 10 },
    { header: 'Entry Date', key: 'entry', width: 20 },
    { header: 'Exit Date', key: 'exit', width: 20 },
    { header: 'Entry Image', key: 'entryImg', width: 20 },
    { header: 'Exit Image', key: 'exitImg', width: 20 },
    { header: 'Review Image', key: 'reviewImg', width: 20 },
    { header: 'Result', key: 'result', width: 8 },
    { header: 'ResultR', key: 'resultR', width: 10 },
    { header: 'Note', key: 'note', width: 48 },
  ]

  const header = ws.getRow(1)
  header.font = { bold: true, color: { argb: 'FFFFFFFF' } }
  header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF17365D' } }

  for (const t of trades) {
    const row = ws.addRow({
      id: t.id,
      code: t.code,
      project: projectName(t.projectId),
      symbol: t.symbol,
      direction: t.direction,
      entry: new Date(t.entryDate),
      exit: t.exitDate ? new Date(t.exitDate) : null,
      entryImg: t.images.entry ? 'Attached' : 'Entry image missing',
      exitImg: t.images.exit ? 'Attached' : 'Exit image missing',
      reviewImg: t.images.review ? 'Attached' : '',
      result: t.result,
      resultR: t.resultR,
      note: t.note ?? '',
    })
    row.getCell('entry').numFmt = 'yyyy-mm-dd hh:mm'
    row.getCell('exit').numFmt = 'yyyy-mm-dd hh:mm'
    row.getCell('resultR').numFmt = '+0.00" R";[Red]-0.00" R";0.00" R"'
    if (t.result) {
      const c = RESULT_FILL[t.result]
      const cell = row.getCell('result')
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: c.fill } }
      cell.font = { color: { argb: c.font } }
    }
  }
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: ws.columns.length } }

  const buf = await wb.xlsx.writeBuffer()
  const url = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `trade-history-${fileTag}.xlsx`
  a.click()
  URL.revokeObjectURL(url)
}
