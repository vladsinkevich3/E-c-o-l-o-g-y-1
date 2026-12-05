import JSZip from 'jszip';
import {
  ASH_COLLECTOR_DATABASE,
  CITY_CLIMATE_PRESETS,
  DEFAULT_POLLUTANT_NORMS,
  FUEL_DATABASE,
  FURNACE_DATABASE,
} from '../data/referenceData';
import { CourseworkCalculationResult, fmtNum } from './calculations';

function escapeXml(str: string | number): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Создание XML строки стилей xl/styles.xml для книги Excel .xlsx:
 * 0: Обычный (Times New Roman 11)
 * 1: Заголовок крупный (Bold, 13pt)
 * 2: Заголовок раздела (Bold, синяя заливка DBEAFE, тонкая рамка)
 * 3: Заголовок таблицы (Bold, серая заливка E2E8F0, по центру, рамка)
 * 4: Обычный текст с рамкой
 * 5: Число исходных данных (ЗЕЛЕНАЯ заливка ECFDF5, жирный, 2 знака, рамка)
 * 6: Число исходных данных 4 знака (ЗЕЛЕНАЯ заливка ECFDF5, жирный, 4 знака, рамка)
 * 7: Число расчетной формулы (СИНЯЯ заливка EFF6FF, жирный, 2 знака, рамка)
 * 8: Число расчетной формулы 4 знака (СИНЯЯ заливка EFF6FF, жирный, 4 знака, рамка)
 * 9: Текст по центру с рамкой
 */
function getStylesXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="2">
    <numFmt numFmtId="164" formatCode="0.00"/>
    <numFmt numFmtId="165" formatCode="0.0000"/>
  </numFmts>
  <fonts count="3">
    <font>
      <sz val="11"/>
      <name val="Times New Roman"/>
    </font>
    <font>
      <b/>
      <sz val="11"/>
      <name val="Times New Roman"/>
    </font>
    <font>
      <b/>
      <sz val="13"/>
      <name val="Times New Roman"/>
    </font>
  </fonts>
  <fills count="5">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFDBEAFE"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFE2E8F0"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFECFDF5"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFEFF6FF"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border>
      <left/><right/><top/><bottom/><diagonal/>
    </border>
    <border>
      <left style="thin"><color rgb="FF94A3B8"/></left>
      <right style="thin"><color rgb="FF94A3B8"/></right>
      <top style="thin"><color rgb="FF94A3B8"/></top>
      <bottom style="thin"><color rgb="FF94A3B8"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="10">
    <!-- 0: Normal -->
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <!-- 1: Title -->
    <xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>
    <!-- 2: Section Header (Blue fill) -->
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
    <!-- 3: Table Header (Gray fill, centered) -->
    <xf numFmtId="0" fontId="1" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center" wrapText="1"/>
    </xf>
    <!-- 4: Cell Text -->
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/>
    <!-- 5: Input Number 2 decimals (Green fill) -->
    <xf numFmtId="164" fontId="1" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="right" vertical="center"/>
    </xf>
    <!-- 6: Input Number 4 decimals (Green fill) -->
    <xf numFmtId="165" fontId="1" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="right" vertical="center"/>
    </xf>
    <!-- 7: Formula Number 2 decimals (Blue fill) -->
    <xf numFmtId="164" fontId="1" fillId="5" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="right" vertical="center"/>
    </xf>
    <!-- 8: Formula Number 4 decimals (Blue fill) -->
    <xf numFmtId="165" fontId="1" fillId="5" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="right" vertical="center"/>
    </xf>
    <!-- 9: Cell Center -->
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
  </cellXfs>
</styleSheet>`;
}

/**
 * Создание XML листа книги Excel
 */
function createWorksheetXml(colsWidth: number[], rowsXml: string): string {
  const colsMarkup = colsWidth
    .map(
      (w, i) =>
        `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`
    )
    .join('');

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <cols>${colsMarkup}</cols>
  <sheetData>
    ${rowsXml}
  </sheetData>
</worksheet>`;
}

/**
 * Главный генератор книги Microsoft Excel (.xlsx) с живыми формулами и базами данных
 */
export async function generateExcelXlsx(res: CourseworkCalculationResult): Promise<Blob> {
  const { input, section3, section4, section5, section6, section7 } = res;
  const ashP = section4.pollutants.find((x) => x.id === 'ash')!;
  const so2P = section4.pollutants.find((x) => x.id === 'so2')!;
  const coP = section4.pollutants.find((x) => x.id === 'co')!;
  const no2P = section4.pollutants.find((x) => x.id === 'no2')!;
  const sumP = section4.pollutants.find((x) => x.id === 'summation')!;
  const zip = new JSZip();

  // [Content_Types].xml
  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet3.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet4.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet5.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet6.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet7.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`
  );

  // _rels/.rels
  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`
  );

  // xl/_rels/workbook.xml.rels
  zip.file(
    'xl/_rels/workbook.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rIdSheet1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rIdSheet2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rIdSheet3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet3.xml"/>
  <Relationship Id="rIdSheet4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet4.xml"/>
  <Relationship Id="rIdSheet5" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet5.xml"/>
  <Relationship Id="rIdSheet6" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet6.xml"/>
  <Relationship Id="rIdSheet7" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet7.xml"/>
</Relationships>`
  );

  // xl/workbook.xml
  zip.file(
    'xl/workbook.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="1_Исходные_и_Выбросы" sheetId="1" r:id="rIdSheet1"/>
    <sheet name="2_Раздел4_Анализ_НДВ" sheetId="2" r:id="rIdSheet2"/>
    <sheet name="3_Раздел5_КОП_СЗЗ_ОНД86" sheetId="3" r:id="rIdSheet3"/>
    <sheet name="4_Разделы6_7_Экономика" sheetId="4" r:id="rIdSheet4"/>
    <sheet name="5_База_Топливо_Табл6_12" sheetId="5" r:id="rIdSheet5"/>
    <sheet name="6_База_Топки_Золоуловители" sheetId="6" r:id="rIdSheet6"/>
    <sheet name="7_База_Климат_Городов" sheetId="7" r:id="rIdSheet7"/>
  </sheets>
</workbook>`
  );

  // xl/styles.xml
  zip.file('xl/styles.xml', getStylesXml());

  // ==========================================
  // ЛИСТ 1: 1_Исходные_и_Выбросы
  // ==========================================
  const sheet1Rows = `
    <row r="1">
      <c r="A1" t="inlineStr" s="1"><is><t>ЭКОЛОГО-ЭКОНОМИЧЕСКИЙ РАСЧЕТ КОТЕЛЬНОЙ УСТАНОВКИ (${escapeXml(input.cityName)}, топливо: ${escapeXml(input.fuelMark)})</t></is></c>
    </row>
    <row r="2">
      <c r="A2" t="inlineStr" s="0"><is><t>Все вычисления выполнены формулами Excel. Зеленые ячейки — редактируемые исходные данные, синие — результат.</t></is></c>
    </row>
    <row r="4">
      <c r="A4" t="inlineStr" s="2"><is><t>1. ИСХОДНЫЕ ДАННЫЕ НА ПРОЕКТИРОВАНИЕ (РЕДАКТИРУЕМЫЕ ЯЧЕЙКИ)</t></is></c>
    </row>
    <row r="5">
      <c r="A5" t="inlineStr" s="3"><is><t>№</t></is></c>
      <c r="B5" t="inlineStr" s="3"><is><t>Наименование параметра</t></is></c>
      <c r="C5" t="inlineStr" s="3"><is><t>Обозначение</t></is></c>
      <c r="D5" t="inlineStr" s="3"><is><t>Значение</t></is></c>
      <c r="E5" t="inlineStr" s="3"><is><t>Ед. изм.</t></is></c>
      <c r="F5" t="inlineStr" s="3"><is><t>Нормативный источник</t></is></c>
    </row>
    <row r="6">
      <c r="A6" s="9"><v>1</v></c>
      <c r="B6" t="inlineStr" s="4"><is><t>Годовой расход топлива</t></is></c>
      <c r="C6" t="inlineStr" s="9"><is><t>B_т</t></is></c>
      <c r="D6" s="5"><v>${input.BtYearTons}</v></c>
      <c r="E6" t="inlineStr" s="9"><is><t>т/год</t></is></c>
      <c r="F6" t="inlineStr" s="4"><is><t>По заданию</t></is></c>
    </row>
    <row r="7">
      <c r="A7" s="9"><v>2</v></c>
      <c r="B7" t="inlineStr" s="4"><is><t>Годовой фонд рабочего времени</t></is></c>
      <c r="C7" t="inlineStr" s="9"><is><t>τ</t></is></c>
      <c r="D7" s="5"><v>${input.tauHours}</v></c>
      <c r="E7" t="inlineStr" s="9"><is><t>ч/год</t></is></c>
      <c r="F7" t="inlineStr" s="4"><is><t>По заданию</t></is></c>
    </row>
    <row r="8">
      <c r="A8" s="9"><v>3</v></c>
      <c r="B8" t="inlineStr" s="4"><is><t>Низшая теплота сгорания топлива</t></is></c>
      <c r="C8" t="inlineStr" s="9"><is><t>Q_н^p</t></is></c>
      <c r="D8" s="5"><v>${input.Qn}</v></c>
      <c r="E8" t="inlineStr" s="9"><is><t>МДж/кг</t></is></c>
      <c r="F8" t="inlineStr" s="4"><is><t>Таблица 6.12, с. 475</t></is></c>
    </row>
    <row r="9">
      <c r="A9" s="9"><v>4</v></c>
      <c r="B9" t="inlineStr" s="4"><is><t>Влажность рабочего топлива</t></is></c>
      <c r="C9" t="inlineStr" s="9"><is><t>W^p</t></is></c>
      <c r="D9" s="5"><v>${input.Wp}</v></c>
      <c r="E9" t="inlineStr" s="9"><is><t>%</t></is></c>
      <c r="F9" t="inlineStr" s="4"><is><t>Таблица 6.12, с. 475</t></is></c>
    </row>
    <row r="10">
      <c r="A10" s="9"><v>5</v></c>
      <c r="B10" t="inlineStr" s="4"><is><t>Зольность рабочего топлива</t></is></c>
      <c r="C10" t="inlineStr" s="9"><is><t>A^p</t></is></c>
      <c r="D10" s="5"><v>${input.Ap}</v></c>
      <c r="E10" t="inlineStr" s="9"><is><t>%</t></is></c>
      <c r="F10" t="inlineStr" s="4"><is><t>Таблица 6.12, с. 475</t></is></c>
    </row>
    <row r="11">
      <c r="A11" s="9"><v>6</v></c>
      <c r="B11" t="inlineStr" s="4"><is><t>Содержание серы в топливе</t></is></c>
      <c r="C11" t="inlineStr" s="9"><is><t>S^p</t></is></c>
      <c r="D11" s="5"><v>${input.Sp}</v></c>
      <c r="E11" t="inlineStr" s="9"><is><t>%</t></is></c>
      <c r="F11" t="inlineStr" s="4"><is><t>Таблица 6.12, с. 475</t></is></c>
    </row>
    <row r="12">
      <c r="A12" s="9"><v>7</v></c>
      <c r="B12" t="inlineStr" s="4"><is><t>Теоретический объем сухих газов</t></is></c>
      <c r="C12" t="inlineStr" s="9"><is><t>L_г^0</t></is></c>
      <c r="D12" s="5"><v>${input.L0g}</v></c>
      <c r="E12" t="inlineStr" s="9"><is><t>м³/кг</t></is></c>
      <c r="F12" t="inlineStr" s="4"><is><t>Таблица 6.12, с. 475</t></is></c>
    </row>
    <row r="13">
      <c r="A13" s="9"><v>8</v></c>
      <c r="B13" t="inlineStr" s="4"><is><t>Коэффициент уноса золы топки</t></is></c>
      <c r="C13" t="inlineStr" s="9"><is><t>f</t></is></c>
      <c r="D13" s="6"><v>${input.fAsh}</v></c>
      <c r="E13" t="inlineStr" s="9"><is><t>—</t></is></c>
      <c r="F13" t="inlineStr" s="4"><is><t>Таблица 6.13, с. 478</t></is></c>
    </row>
    <row r="14">
      <c r="A14" s="9"><v>9</v></c>
      <c r="B14" t="inlineStr" s="4"><is><t>Коэффициент избытка воздуха</t></is></c>
      <c r="C14" t="inlineStr" s="9"><is><t>α</t></is></c>
      <c r="D14" s="5"><v>${input.alphaAir}</v></c>
      <c r="E14" t="inlineStr" s="9"><is><t>—</t></is></c>
      <c r="F14" t="inlineStr" s="4"><is><t>Таблица 6.13, с. 478</t></is></c>
    </row>
    <row r="15">
      <c r="A15" s="9"><v>10</v></c>
      <c r="B15" t="inlineStr" s="4"><is><t>Потери тепла от хим. недожога</t></is></c>
      <c r="C15" t="inlineStr" s="9"><is><t>q_3</t></is></c>
      <c r="D15" s="5"><v>${input.q3}</v></c>
      <c r="E15" t="inlineStr" s="9"><is><t>%</t></is></c>
      <c r="F15" t="inlineStr" s="4"><is><t>Таблица 6.13, с. 478</t></is></c>
    </row>
    <row r="16">
      <c r="A16" s="9"><v>11</v></c>
      <c r="B16" t="inlineStr" s="4"><is><t>Потери тепла от мех. недожога</t></is></c>
      <c r="C16" t="inlineStr" s="9"><is><t>q_4</t></is></c>
      <c r="D16" s="5"><v>${input.q4}</v></c>
      <c r="E16" t="inlineStr" s="9"><is><t>%</t></is></c>
      <c r="F16" t="inlineStr" s="4"><is><t>Таблица 6.13, с. 478</t></is></c>
    </row>
    <row r="17">
      <c r="A17" s="9"><v>12</v></c>
      <c r="B17" t="inlineStr" s="4"><is><t>Коэффициент R для CO</t></is></c>
      <c r="C17" t="inlineStr" s="9"><is><t>R</t></is></c>
      <c r="D17" s="5"><v>${input.Rco}</v></c>
      <c r="E17" t="inlineStr" s="9"><is><t>—</t></is></c>
      <c r="F17" t="inlineStr" s="4"><is><t>Хрусталев Б.М., с. 478</t></is></c>
    </row>
    <row r="18">
      <c r="A18" s="9"><v>13</v></c>
      <c r="B18" t="inlineStr" s="4"><is><t>Степень очистки золоуловителя</t></is></c>
      <c r="C18" t="inlineStr" s="9"><is><t>η_з</t></is></c>
      <c r="D18" s="5"><v>${input.etaZ}</v></c>
      <c r="E18" t="inlineStr" s="9"><is><t>доли ед.</t></is></c>
      <c r="F18" t="inlineStr" s="4"><is><t>Таблица 6.10, с. 471</t></is></c>
    </row>
    <row r="19">
      <c r="A19" s="9"><v>14</v></c>
      <c r="B19" t="inlineStr" s="4"><is><t>Связывание серы в котле</t></is></c>
      <c r="C19" t="inlineStr" s="9"><is><t>η'_SO2</t></is></c>
      <c r="D19" s="5"><v>${input.etaSO2Primary}</v></c>
      <c r="E19" t="inlineStr" s="9"><is><t>доли ед.</t></is></c>
      <c r="F19" t="inlineStr" s="4"><is><t>Таблица 6.12, с. 475</t></is></c>
    </row>
    <row r="20">
      <c r="A20" s="9"><v>15</v></c>
      <c r="B20" t="inlineStr" s="4"><is><t>Связывание серы в золоуловителе</t></is></c>
      <c r="C20" t="inlineStr" s="9"><is><t>η''_SO2</t></is></c>
      <c r="D20" s="5"><v>${input.etaSO2Secondary}</v></c>
      <c r="E20" t="inlineStr" s="9"><is><t>доли ед.</t></is></c>
      <c r="F20" t="inlineStr" s="4"><is><t>Таблица 6.10, с. 471</t></is></c>
    </row>
    <row r="21">
      <c r="A21" s="9"><v>16</v></c>
      <c r="B21" t="inlineStr" s="4"><is><t>Удельный выброс оксидов азота</t></is></c>
      <c r="C21" t="inlineStr" s="9"><is><t>K_NO2</t></is></c>
      <c r="D21" s="5"><v>${section3.effectiveKno2}</v></c>
      <c r="E21" t="inlineStr" s="9"><is><t>кг/ГДж</t></is></c>
      <c r="F21" t="inlineStr" s="4"><is><t>Рис. 6.2 Хрусталева Б.М.</t></is></c>
    </row>
    <row r="22">
      <c r="A22" s="9"><v>17</v></c>
      <c r="B22" t="inlineStr" s="4"><is><t>Высота дымовой трубы</t></is></c>
      <c r="C22" t="inlineStr" s="9"><is><t>H</t></is></c>
      <c r="D22" s="5"><v>${input.H}</v></c>
      <c r="E22" t="inlineStr" s="9"><is><t>м</t></is></c>
      <c r="F22" t="inlineStr" s="4"><is><t>По заданию</t></is></c>
    </row>
    <row r="23">
      <c r="A23" s="9"><v>18</v></c>
      <c r="B23" t="inlineStr" s="4"><is><t>Скорость газов в устье трубы</t></is></c>
      <c r="C23" t="inlineStr" s="9"><is><t>w_0</t></is></c>
      <c r="D23" s="5"><v>${input.w0}</v></c>
      <c r="E23" t="inlineStr" s="9"><is><t>м/с</t></is></c>
      <c r="F23" t="inlineStr" s="4"><is><t>По заданию</t></is></c>
    </row>
    <row r="24">
      <c r="A24" s="9"><v>19</v></c>
      <c r="B24" t="inlineStr" s="4"><is><t>Температура уходящих газов</t></is></c>
      <c r="C24" t="inlineStr" s="9"><is><t>t_д</t></is></c>
      <c r="D24" s="5"><v>${input.tGas}</v></c>
      <c r="E24" t="inlineStr" s="9"><is><t>°C</t></is></c>
      <c r="F24" t="inlineStr" s="4"><is><t>По заданию</t></is></c>
    </row>
    <row r="25">
      <c r="A25" s="9"><v>20</v></c>
      <c r="B25" t="inlineStr" s="4"><is><t>Температура воздуха снаружи</t></is></c>
      <c r="C25" t="inlineStr" s="9"><is><t>t_в</t></is></c>
      <c r="D25" s="5"><v>${input.tAir}</v></c>
      <c r="E25" t="inlineStr" s="9"><is><t>°C</t></is></c>
      <c r="F25" t="inlineStr" s="4"><is><t>СНиП 23-01-99*</t></is></c>
    </row>
    <row r="26">
      <c r="A26" s="9"><v>21</v></c>
      <c r="B26" t="inlineStr" s="4"><is><t>Коэффициент стратификации</t></is></c>
      <c r="C26" t="inlineStr" s="9"><is><t>A</t></is></c>
      <c r="D26" s="5"><v>${input.A}</v></c>
      <c r="E26" t="inlineStr" s="9"><is><t>—</t></is></c>
      <c r="F26" t="inlineStr" s="4"><is><t>ОНД-86</t></is></c>
    </row>
    <row r="27">
      <c r="A27" s="9"><v>22</v></c>
      <c r="B27" t="inlineStr" s="4"><is><t>Коэффициент рельефа местности</t></is></c>
      <c r="C27" t="inlineStr" s="9"><is><t>η_р</t></is></c>
      <c r="D27" s="5"><v>${input.etaRelief}</v></c>
      <c r="E27" t="inlineStr" s="9"><is><t>—</t></is></c>
      <c r="F27" t="inlineStr" s="4"><is><t>ОНД-86</t></is></c>
    </row>
    <row r="28">
      <c r="A28" s="9"><v>23</v></c>
      <c r="B28" t="inlineStr" s="4"><is><t>Координата X расчетной точки</t></is></c>
      <c r="C28" t="inlineStr" s="9"><is><t>X</t></is></c>
      <c r="D28" s="5"><v>${input.pointX}</v></c>
      <c r="E28" t="inlineStr" s="9"><is><t>м</t></is></c>
      <c r="F28" t="inlineStr" s="4"><is><t>По заданию</t></is></c>
    </row>
    <row r="29">
      <c r="A29" s="9"><v>24</v></c>
      <c r="B29" t="inlineStr" s="4"><is><t>Координата Y расчетной точки</t></is></c>
      <c r="C29" t="inlineStr" s="9"><is><t>Y</t></is></c>
      <c r="D29" s="5"><v>${input.pointY}</v></c>
      <c r="E29" t="inlineStr" s="9"><is><t>м</t></is></c>
      <c r="F29" t="inlineStr" s="4"><is><t>По заданию</t></is></c>
    </row>

    <row r="32">
      <c r="A32" t="inlineStr" s="2"><is><t>2. РАСЧЕТ РАСХОДА ТОПЛИВА И ВЫБРОСОВ (ФОРМУЛЫ EXCEL)</t></is></c>
    </row>
    <row r="33">
      <c r="A33" s="9"><v>25</v></c>
      <c r="B33" t="inlineStr" s="4"><is><t>Секундный расход топлива</t></is></c>
      <c r="C33" t="inlineStr" s="9"><is><t>B_с</t></is></c>
      <c r="D33" s="7"><f>D6*1000000/(D7*3600)</f><v>${section3.BsGs}</v></c>
      <c r="E33" t="inlineStr" s="9"><is><t>г/с</t></is></c>
      <c r="F33" t="inlineStr" s="4"><is><t>= D6*10⁶ / (D7*3600)</t></is></c>
    </row>
    <row r="34">
      <c r="A34" s="9"><v>26</v></c>
      <c r="B34" t="inlineStr" s="4"><is><t>Секундный расход топлива</t></is></c>
      <c r="C34" t="inlineStr" s="9"><is><t>B_с</t></is></c>
      <c r="D34" s="8"><f>D33/1000</f><v>${section3.BsKgs}</v></c>
      <c r="E34" t="inlineStr" s="9"><is><t>кг/с</t></is></c>
      <c r="F34" t="inlineStr" s="4"><is><t>= D33 / 1000</t></is></c>
    </row>
    <row r="35">
      <c r="A35" s="9"><v>27</v></c>
      <c r="B35" t="inlineStr" s="4"><is><t>Часовой расход топлива</t></is></c>
      <c r="C35" t="inlineStr" s="9"><is><t>B_ч</t></is></c>
      <c r="D35" s="7"><f>D6*1000/D7</f><v>${section3.BhKgh}</v></c>
      <c r="E35" t="inlineStr" s="9"><is><t>кг/ч</t></is></c>
      <c r="F35" t="inlineStr" s="4"><is><t>= D6*1000 / D7</t></is></c>
    </row>

    <!-- Выбросы ЗВ -->
    <row r="37">
      <c r="A37" s="9"><v>28</v></c>
      <c r="B37" t="inlineStr" s="4"><is><t>Выброс золы без золоуловителя (η_з=0)</t></is></c>
      <c r="C37" t="inlineStr" s="9"><is><t>M_тв,0</t></is></c>
      <c r="D37" s="7"><f>D33*D10*D13</f><v>${section3.mAshUnpurifiedGs}</v></c>
      <c r="E37" t="inlineStr" s="9"><is><t>г/с</t></is></c>
      <c r="F37" t="inlineStr" s="4"><is><t>= D33 * D10 * D13</t></is></c>
    </row>
    <row r="38">
      <c r="A38" s="9"><v>29</v></c>
      <c r="B38" t="inlineStr" s="4"><is><t>Валовой выброс золы без золоуловителя</t></is></c>
      <c r="C38" t="inlineStr" s="9"><is><t>M'_тв,0</t></is></c>
      <c r="D38" s="7"><f>D37*D7*3600/1000000</f><v>${section3.mAshUnpurifiedTonsYear}</v></c>
      <c r="E38" t="inlineStr" s="9"><is><t>т/год</t></is></c>
      <c r="F38" t="inlineStr" s="4"><is><t>= D37 * D7 * 3600 / 10⁶</t></is></c>
    </row>
    <row r="39">
      <c r="A39" s="9"><v>30</v></c>
      <c r="B39" t="inlineStr" s="4"><is><t>Выброс золы с золоуловителем (η_з)</t></is></c>
      <c r="C39" t="inlineStr" s="9"><is><t>M_тв</t></is></c>
      <c r="D39" s="7"><f>D37*(1-D18)</f><v>${section3.mAshGs}</v></c>
      <c r="E39" t="inlineStr" s="9"><is><t>г/с</t></is></c>
      <c r="F39" t="inlineStr" s="4"><is><t>= D37 * (1 - D18)</t></is></c>
    </row>
    <row r="40">
      <c r="A40" s="9"><v>31</v></c>
      <c r="B40" t="inlineStr" s="4"><is><t>Валовой выброс золы с золоуловителем</t></is></c>
      <c r="C40" t="inlineStr" s="9"><is><t>M'_тв</t></is></c>
      <c r="D40" s="7"><f>D39*D7*3600/1000000</f><v>${section3.mAshTonsYear}</v></c>
      <c r="E40" t="inlineStr" s="9"><is><t>т/год</t></is></c>
      <c r="F40" t="inlineStr" s="4"><is><t>= D39 * D7 * 3600 / 10⁶</t></is></c>
    </row>

    <!-- SO2 -->
    <row r="42">
      <c r="A42" s="9"><v>32</v></c>
      <c r="B42" t="inlineStr" s="4"><is><t>Массовый выброс диоксида серы SO2</t></is></c>
      <c r="C42" t="inlineStr" s="9"><is><t>M_SO2</t></is></c>
      <c r="D42" s="7"><f>0.02*D33*D11*(1-D19)*(1-D20)</f><v>${section3.mSo2Gs}</v></c>
      <c r="E42" t="inlineStr" s="9"><is><t>г/с</t></is></c>
      <c r="F42" t="inlineStr" s="4"><is><t>= 0.02 * D33 * D11 * (1-D19) * (1-D20)</t></is></c>
    </row>
    <row r="43">
      <c r="A43" s="9"><v>33</v></c>
      <c r="B43" t="inlineStr" s="4"><is><t>Валовой выброс диоксида серы SO2</t></is></c>
      <c r="C43" t="inlineStr" s="9"><is><t>M'_SO2</t></is></c>
      <c r="D43" s="7"><f>D42*D7*3600/1000000</f><v>${section3.mSo2TonsYear}</v></c>
      <c r="E43" t="inlineStr" s="9"><is><t>т/год</t></is></c>
      <c r="F43" t="inlineStr" s="4"><is><t>= D42 * D7 * 3600 / 10⁶</t></is></c>
    </row>

    <!-- CO -->
    <row r="45">
      <c r="A45" s="9"><v>34</v></c>
      <c r="B45" t="inlineStr" s="4"><is><t>Выход оксида углерода C_CO</t></is></c>
      <c r="C45" t="inlineStr" s="9"><is><t>C_CO</t></is></c>
      <c r="D45" s="7"><f>D15*D17*D8</f><v>${section3.cCoKgTon}</v></c>
      <c r="E45" t="inlineStr" s="9"><is><t>кг/т</t></is></c>
      <c r="F45" t="inlineStr" s="4"><is><t>= D15 * D17 * D8</t></is></c>
    </row>
    <row r="46">
      <c r="A46" s="9"><v>35</v></c>
      <c r="B46" t="inlineStr" s="4"><is><t>Массовый выброс оксида углерода CO</t></is></c>
      <c r="C46" t="inlineStr" s="9"><is><t>M_CO</t></is></c>
      <c r="D46" s="7"><f>0.001*D33*D45*(1-D16/100)</f><v>${section3.mCoGs}</v></c>
      <c r="E46" t="inlineStr" s="9"><is><t>г/с</t></is></c>
      <c r="F46" t="inlineStr" s="4"><is><t>= 0.001 * D33 * D45 * (1 - D16/100)</t></is></c>
    </row>
    <row r="47">
      <c r="A47" s="9"><v>36</v></c>
      <c r="B47" t="inlineStr" s="4"><is><t>Валовой выброс оксида углерода CO</t></is></c>
      <c r="C47" t="inlineStr" s="9"><is><t>M'_CO</t></is></c>
      <c r="D47" s="7"><f>D46*D7*3600/1000000</f><v>${section3.mCoTonsYear}</v></c>
      <c r="E47" t="inlineStr" s="9"><is><t>т/год</t></is></c>
      <c r="F47" t="inlineStr" s="4"><is><t>= D46 * D7 * 3600 / 10⁶</t></is></c>
    </row>

    <!-- NO2 -->
    <row r="49">
      <c r="A49" s="9"><v>37</v></c>
      <c r="B49" t="inlineStr" s="4"><is><t>Тепловая мощность топки Q_p</t></is></c>
      <c r="C49" t="inlineStr" s="9"><is><t>Q_p</t></is></c>
      <c r="D49" s="7"><f>D8*D33</f><v>${section3.QpKw}</v></c>
      <c r="E49" t="inlineStr" s="9"><is><t>кВт</t></is></c>
      <c r="F49" t="inlineStr" s="4"><is><t>= D8 * D33</t></is></c>
    </row>
    <row r="50">
      <c r="A50" s="9"><v>38</v></c>
      <c r="B50" t="inlineStr" s="4"><is><t>Тепловая мощность топки Q_p</t></is></c>
      <c r="C50" t="inlineStr" s="9"><is><t>Q_p</t></is></c>
      <c r="D50" s="7"><f>D49/1000</f><v>${section3.QpMw}</v></c>
      <c r="E50" t="inlineStr" s="9"><is><t>МВт</t></is></c>
      <c r="F50" t="inlineStr" s="4"><is><t>= D49 / 1000</t></is></c>
    </row>
    <row r="51">
      <c r="A51" s="9"><v>39</v></c>
      <c r="B51" t="inlineStr" s="4"><is><t>Массовый выброс диоксида азота NO2</t></is></c>
      <c r="C51" t="inlineStr" s="9"><is><t>M_NO2</t></is></c>
      <c r="D51" s="7"><f>0.001*D33*D8*D21</f><v>${section3.mNo2Gs}</v></c>
      <c r="E51" t="inlineStr" s="9"><is><t>г/с</t></is></c>
      <c r="F51" t="inlineStr" s="4"><is><t>= 0.001 * D33 * D8 * D21</t></is></c>
    </row>
    <row r="52">
      <c r="A52" s="9"><v>40</v></c>
      <c r="B52" t="inlineStr" s="4"><is><t>Валовой выброс диоксида азота NO2</t></is></c>
      <c r="C52" t="inlineStr" s="9"><is><t>M'_NO2</t></is></c>
      <c r="D52" s="7"><f>D51*D7*3600/1000000</f><v>${section3.mNo2TonsYear}</v></c>
      <c r="E52" t="inlineStr" s="9"><is><t>т/год</t></is></c>
      <c r="F52" t="inlineStr" s="4"><is><t>= D51 * D7 * 3600 / 10⁶</t></is></c>
    </row>

    <!-- Итого -->
    <row r="54">
      <c r="A54" s="9"><v>41</v></c>
      <c r="B54" t="inlineStr" s="2"><is><t>ИТОГОВЫЙ МАССОВЫЙ ВЫБРОС С ОЧИСТКОЙ</t></is></c>
      <c r="C54" t="inlineStr" s="9"><is><t>∑M</t></is></c>
      <c r="D54" s="7"><f>D39+D42+D46+D51</f><v>${section3.totalMGs}</v></c>
      <c r="E54" t="inlineStr" s="9"><is><t>г/с</t></is></c>
      <c r="F54" t="inlineStr" s="4"><is><t>= D39 + D42 + D46 + D51</t></is></c>
    </row>
    <row r="55">
      <c r="A55" s="9"><v>42</v></c>
      <c r="B55" t="inlineStr" s="2"><is><t>ИТОГОВЫЙ ВАЛОВОЙ ВЫБРОС С ОЧИСТКОЙ</t></is></c>
      <c r="C55" t="inlineStr" s="9"><is><t>∑M'</t></is></c>
      <c r="D55" s="7"><f>D40+D43+D47+D52</f><v>${section3.totalMTonsYear}</v></c>
      <c r="E55" t="inlineStr" s="9"><is><t>т/год</t></is></c>
      <c r="F55" t="inlineStr" s="4"><is><t>= D40 + D43 + D47 + D52</t></is></c>
    </row>
  `;
  zip.file('xl/worksheets/sheet1.xml', createWorksheetXml([6, 38, 14, 16, 12, 32], sheet1Rows));

  // ==========================================
  // ЛИСТ 2: 2_Раздел4_Анализ_НДВ
  // ==========================================
  const sheet2Rows = `
    <row r="1">
      <c r="A1" t="inlineStr" s="1"><is><t>РАЗДЕЛ 4: АНАЛИЗ ВЫБРОСОВ, ПАРАМЕТРЫ ОНД-86 И НОРМАТИВЫ НДВ</t></is></c>
    </row>
    <row r="3">
      <c r="A3" t="inlineStr" s="2"><is><t>ПАРАМЕТРЫ ДЫМОВЫХ ГАЗОВ И ТРУБЫ (ОНД-86)</t></is></c>
    </row>
    <row r="4">
      <c r="A4" t="inlineStr" s="3"><is><t>№</t></is></c>
      <c r="B4" t="inlineStr" s="3"><is><t>Параметр</t></is></c>
      <c r="C4" t="inlineStr" s="3"><is><t>Обозначение</t></is></c>
      <c r="D4" t="inlineStr" s="3"><is><t>Формула Excel</t></is></c>
      <c r="E4" t="inlineStr" s="3"><is><t>Ед. изм.</t></is></c>
      <c r="F4" t="inlineStr" s="3"><is><t>Расчетное значение</t></is></c>
    </row>
    <row r="5">
      <c r="A5" s="9"><v>1</v></c>
      <c r="B5" t="inlineStr" s="4"><is><t>Объемный расход дымовых газов</t></is></c>
      <c r="C5" t="inlineStr" s="9"><is><t>L_д</t></is></c>
      <c r="D5" s="7"><f>'1_Исходные_и_Выбросы'!D14*'1_Исходные_и_Выбросы'!D12*(('1_Исходные_и_Выбросы'!D24+273)/293)*'1_Исходные_и_Выбросы'!D34</f><v>${section4.LdM3s}</v></c>
      <c r="E5" t="inlineStr" s="9"><is><t>м³/с</t></is></c>
      <c r="F5" t="inlineStr" s="4"><is><t>= α · L_0^г · (T_д/293) · B_с · 10⁻³</t></is></c>
    </row>
    <row r="6">
      <c r="A6" s="9"><v>2</v></c>
      <c r="B6" t="inlineStr" s="4"><is><t>Диаметр устья трубы</t></is></c>
      <c r="C6" t="inlineStr" s="9"><is><t>D</t></is></c>
      <c r="D6" s="7"><f>SQRT(4*D5/(PI()*'1_Исходные_и_Выбросы'!D23))</f><v>${section4.D}</v></c>
      <c r="E6" t="inlineStr" s="9"><is><t>м</t></is></c>
      <c r="F6" t="inlineStr" s="4"><is><t>= SQRT(4 · L_д / (π · w_0))</t></is></c>
    </row>
    <row r="7">
      <c r="A7" s="9"><v>3</v></c>
      <c r="B7" t="inlineStr" s="4"><is><t>Разность температур</t></is></c>
      <c r="C7" t="inlineStr" s="9"><is><t>Δt</t></is></c>
      <c r="D7" s="7"><f>'1_Исходные_и_Выбросы'!D24-'1_Исходные_и_Выбросы'!D25</f><v>${section4.deltaT}</v></c>
      <c r="E7" t="inlineStr" s="9"><is><t>°C</t></is></c>
      <c r="F7" t="inlineStr" s="4"><is><t>= t_д - t_в</t></is></c>
    </row>
    <row r="8">
      <c r="A8" s="9"><v>4</v></c>
      <c r="B8" t="inlineStr" s="4"><is><t>Параметр f (ОНД-86)</t></is></c>
      <c r="C8" t="inlineStr" s="9"><is><t>f</t></is></c>
      <c r="D8" s="7"><f>(1000*'1_Исходные_и_Выбросы'!D23^2*D6)/('1_Исходные_и_Выбросы'!D22^2*D7)</f><v>${section4.fOnd}</v></c>
      <c r="E8" t="inlineStr" s="9"><is><t>м/(с²·°C)</t></is></c>
      <c r="F8" t="inlineStr" s="4"><is><t>= (1000 · w_0² · D) / (H² · Δt)</t></is></c>
    </row>
    <row r="9">
      <c r="A9" s="9"><v>5</v></c>
      <c r="B9" t="inlineStr" s="4"><is><t>Параметр v_м (ОНД-86)</t></is></c>
      <c r="C9" t="inlineStr" s="9"><is><t>v_м</t></is></c>
      <c r="D9" s="7"><f>0.65*(D5*D7/'1_Исходные_и_Выбросы'!D22)^(1/3)</f><v>${section4.vM}</v></c>
      <c r="E9" t="inlineStr" s="9"><is><t>м/с</t></is></c>
      <c r="F9" t="inlineStr" s="4"><is><t>= 0.65 · (L_д · Δt / H)^(1/3)</t></is></c>
    </row>
    <row r="10">
      <c r="A10" s="9"><v>6</v></c>
      <c r="B10" t="inlineStr" s="4"><is><t>Коэффициент m (ОНД-86)</t></is></c>
      <c r="C10" t="inlineStr" s="9"><is><t>m</t></is></c>
      <c r="D10" s="8"><f>IF(D8&lt;100, 1/(0.67+0.1*SQRT(D8)+0.34*D8^(1/3)), 1.47/D8^(1/3))</f><v>${section4.mCoeff}</v></c>
      <c r="E10" t="inlineStr" s="9"><is><t>—</t></is></c>
      <c r="F10" t="inlineStr" s="4"><is><t>По формуле ОНД-86 для f &lt; 100</t></is></c>
    </row>
    <row r="11">
      <c r="A11" s="9"><v>7</v></c>
      <c r="B11" t="inlineStr" s="4"><is><t>Коэффициент n (ОНД-86)</t></is></c>
      <c r="C11" t="inlineStr" s="9"><is><t>n</t></is></c>
      <c r="D11" s="8"><f>IF(D9&gt;=2, 1, IF(D9&gt;=0.5, 0.532*D9^2-2.13*D9+3.13, 4.4*D9))</f><v>${section4.nCoeff}</v></c>
      <c r="E11" t="inlineStr" s="9"><is><t>—</t></is></c>
      <c r="F11" t="inlineStr" s="4"><is><t>По формуле ОНД-86 для v_м</t></is></c>
    </row>

    <!-- Таблица 4.1 -->
    <row r="14">
      <c r="A14" t="inlineStr" s="2"><is><t>ТАБЛИЦА 4.1: СВОДНЫЕ РАСЧЕТЫ АНАЛИЗА ВЫБРОСОВ И НДВ ПО ВСЕМ ВЕЩЕСТВАМ</t></is></c>
    </row>
    <row r="15">
      <c r="A15" t="inlineStr" s="3"><is><t>Загрязняющее вещество</t></is></c>
      <c r="B15" t="inlineStr" s="3"><is><t>ПДК_мр, мг/м³</t></is></c>
      <c r="C15" t="inlineStr" s="3"><is><t>Выброс M_i, г/с</t></is></c>
      <c r="D15" t="inlineStr" s="3"><is><t>Выброс M'_i, т/год</t></is></c>
      <c r="E15" t="inlineStr" s="3"><is><t>L_п, м³/с</t></is></c>
      <c r="F15" t="inlineStr" s="3"><is><t>П_i, м³/с</t></is></c>
      <c r="G15" t="inlineStr" s="3"><is><t>F_i</t></is></c>
      <c r="H15" t="inlineStr" s="3"><is><t>НДВ_i, г/с</t></is></c>
      <c r="I15" t="inlineStr" s="3"><is><t>M_i / НДВ_i</t></is></c>
    </row>

    <!-- Зола -->
    <row r="16">
      <c r="A16" t="inlineStr" s="4"><is><t>Зола (твердые частицы)</t></is></c>
      <c r="B16" s="5"><v>${DEFAULT_POLLUTANT_NORMS.ash.pdkMr}</v></c>
      <c r="C16" s="7"><f>'1_Исходные_и_Выбросы'!D39</f><v>${section3.mAshGs}</v></c>
      <c r="D16" s="7"><f>'1_Исходные_и_Выбросы'!D40</f><v>${section3.mAshTonsYear}</v></c>
      <c r="E16" s="7"><f>1000*C16/B16</f><v>${ashP.lAirRequiredM3s}</v></c>
      <c r="F16" s="7"><f>E16*(D6/('1_Исходные_и_Выбросы'!D22+D6))*(C16/D5/B16)</f><v>${ashP.piImpactG}</v></c>
      <c r="G16" s="7"><f>IF('1_Исходные_и_Выбросы'!D18&gt;=0.9, 2.0, IF('1_Исходные_и_Выбросы'!D18&gt;=0.75, 2.5, 3.0))</f><v>${ashP.sedimentationF}</v></c>
      <c r="H16" s="7"><f>((B16-0.1*B16)*'1_Исходные_и_Выбросы'!D22^2*(D5*D7)^(1/3))/('1_Исходные_и_Выбросы'!D26*G16*D10*D11*'1_Исходные_и_Выбросы'!D27)</f><v>${ashP.ndvGs}</v></c>
      <c r="I16" s="7"><f>C16/H16</f><v>${ashP.ndvRatio}</v></c>
    </row>

    <!-- SO2 -->
    <row r="17">
      <c r="A17" t="inlineStr" s="4"><is><t>Диоксид серы (SO2)</t></is></c>
      <c r="B17" s="5"><v>${DEFAULT_POLLUTANT_NORMS.so2.pdkMr}</v></c>
      <c r="C17" s="7"><f>'1_Исходные_и_Выбросы'!D42</f><v>${section3.mSo2Gs}</v></c>
      <c r="D17" s="7"><f>'1_Исходные_и_Выбросы'!D43</f><v>${section3.mSo2TonsYear}</v></c>
      <c r="E17" s="7"><f>1000*C17/B17</f><v>${so2P.lAirRequiredM3s}</v></c>
      <c r="F17" s="7"><f>E17*(D6/('1_Исходные_и_Выбросы'!D22+D6))*(C17/D5/B17)</f><v>${so2P.piImpactG}</v></c>
      <c r="G17" s="9"><v>1.0</v></c>
      <c r="H17" s="7"><f>((B17-0.1*B17)*'1_Исходные_и_Выбросы'!D22^2*(D5*D7)^(1/3))/('1_Исходные_и_Выбросы'!D26*G17*D10*D11*'1_Исходные_и_Выбросы'!D27)</f><v>${so2P.ndvGs}</v></c>
      <c r="I17" s="7"><f>C17/H17</f><v>${so2P.ndvRatio}</v></c>
    </row>

    <!-- CO -->
    <row r="18">
      <c r="A18" t="inlineStr" s="4"><is><t>Оксид углерода (CO)</t></is></c>
      <c r="B18" s="5"><v>${DEFAULT_POLLUTANT_NORMS.co.pdkMr}</v></c>
      <c r="C18" s="7"><f>'1_Исходные_и_Выбросы'!D46</f><v>${section3.mCoGs}</v></c>
      <c r="D18" s="7"><f>'1_Исходные_и_Выбросы'!D47</f><v>${section3.mCoTonsYear}</v></c>
      <c r="E18" s="7"><f>1000*C18/B18</f><v>${coP.lAirRequiredM3s}</v></c>
      <c r="F18" s="7"><f>E18*(D6/('1_Исходные_и_Выбросы'!D22+D6))*(C18/D5/B18)</f><v>${coP.piImpactG}</v></c>
      <c r="G18" s="9"><v>1.0</v></c>
      <c r="H18" s="7"><f>((B18-0.1*B18)*'1_Исходные_и_Выбросы'!D22^2*(D5*D7)^(1/3))/('1_Исходные_и_Выбросы'!D26*G18*D10*D11*'1_Исходные_и_Выбросы'!D27)</f><v>${coP.ndvGs}</v></c>
      <c r="I18" s="7"><f>C18/H18</f><v>${coP.ndvRatio}</v></c>
    </row>

    <!-- NO2 -->
    <row r="19">
      <c r="A19" t="inlineStr" s="4"><is><t>Диоксид азота (NO2)</t></is></c>
      <c r="B19" s="5"><v>${DEFAULT_POLLUTANT_NORMS.no2.pdkMr}</v></c>
      <c r="C19" s="7"><f>'1_Исходные_и_Выбросы'!D51</f><v>${section3.mNo2Gs}</v></c>
      <c r="D19" s="7"><f>'1_Исходные_и_Выбросы'!D52</f><v>${section3.mNo2TonsYear}</v></c>
      <c r="E19" s="7"><f>1000*C19/B19</f><v>${no2P.lAirRequiredM3s}</v></c>
      <c r="F19" s="7"><f>E19*(D6/('1_Исходные_и_Выбросы'!D22+D6))*(C19/D5/B19)</f><v>${no2P.piImpactG}</v></c>
      <c r="G19" s="9"><v>1.0</v></c>
      <c r="H19" s="7"><f>((B19-0.1*B19)*'1_Исходные_и_Выбросы'!D22^2*(D5*D7)^(1/3))/('1_Исходные_и_Выбросы'!D26*G19*D10*D11*'1_Исходные_и_Выбросы'!D27)</f><v>${no2P.ndvGs}</v></c>
      <c r="I19" s="7"><f>C19/H19</f><v>${no2P.ndvRatio}</v></c>
    </row>

    <!-- Суммация NO2+SO2 -->
    <row r="20">
      <c r="A20" t="inlineStr" s="4"><is><t>Группа суммации №7 (NO2+SO2, прив. к NO2)</t></is></c>
      <c r="B20" s="5"><v>${DEFAULT_POLLUTANT_NORMS.no2.pdkMr}</v></c>
      <c r="C20" s="7"><f>C19+C17*(B19/B17)</f><v>${sumP.mGs}</v></c>
      <c r="D20" s="7"><f>D19+D17*(B19/B17)</f><v>${sumP.mTonsYear}</v></c>
      <c r="E20" s="7"><f>1000*C20/B20</f><v>${sumP.lAirRequiredM3s}</v></c>
      <c r="F20" s="7"><f>E20*(D6/('1_Исходные_и_Выбросы'!D22+D6))*(C20/D5/B20)</f><v>${sumP.piImpactG}</v></c>
      <c r="G20" s="9"><v>1.0</v></c>
      <c r="H20" s="7"><f>((B20-0.1*B20)*'1_Исходные_и_Выбросы'!D22^2*(D5*D7)^(1/3))/('1_Исходные_и_Выбросы'!D26*G20*D10*D11*'1_Исходные_и_Выбросы'!D27)</f><v>${sumP.ndvGs}</v></c>
      <c r="I20" s="7"><f>C20/H20</f><v>${sumP.ndvRatio}</v></c>
    </row>
  `;
  zip.file('xl/worksheets/sheet2.xml', createWorksheetXml([32, 14, 16, 16, 14, 14, 8, 16, 14], sheet2Rows));

  // ==========================================
  // ЛИСТ 3: 3_Раздел5_КОП_СЗЗ_ОНД86
  // ==========================================
  const sheet3Rows = `
    <row r="1">
      <c r="A1" t="inlineStr" s="1"><is><t>РАЗДЕЛ 5: КОЭФФИЦИЕНТ ОПАСНОСТИ (КОП), РАЗМЕР СЗЗ И РАССЕИВАНИЕ ОНД-86</t></is></c>
    </row>
    <row r="3">
      <c r="A3" t="inlineStr" s="2"><is><t>1. РАСЧЕТ КОЭФФИЦИЕНТА ОПАСНОСТИ ПРЕДПРИЯТИЯ (КОП)</t></is></c>
    </row>
    <row r="4">
      <c r="A4" t="inlineStr" s="3"><is><t>Вещество</t></is></c>
      <c r="B4" t="inlineStr" s="3"><is><t>ПДК_сс, мг/м³</t></is></c>
      <c r="C4" t="inlineStr" s="3"><is><t>Выброс M'_i, т/год</t></is></c>
      <c r="D4" t="inlineStr" s="3"><is><t>M'_i / ПДК_сс</t></is></c>
      <c r="E4" t="inlineStr" s="3"><is><t>Показатель α_i</t></is></c>
      <c r="F4" t="inlineStr" s="3"><is><t>КОП_i</t></is></c>
    </row>
    <row r="5">
      <c r="A5" t="inlineStr" s="4"><is><t>Зола</t></is></c>
      <c r="B5" s="5"><v>${DEFAULT_POLLUTANT_NORMS.ash.pdkSs}</v></c>
      <c r="C5" s="7"><f>'1_Исходные_и_Выбросы'!D40</f><v>${section3.mAshTonsYear}</v></c>
      <c r="D5" s="7"><f>C5/B5</f><v>${section3.mAshTonsYear / DEFAULT_POLLUTANT_NORMS.ash.pdkSs}</v></c>
      <c r="E5" s="5"><v>${DEFAULT_POLLUTANT_NORMS.ash.alphaKop}</v></c>
      <c r="F5" s="7"><f>IF(D5&gt;=1, D5^E5, 0)</f><v>${section5.kopRows[0].kopValue}</v></c>
    </row>
    <row r="6">
      <c r="A6" t="inlineStr" s="4"><is><t>Диоксид серы</t></is></c>
      <c r="B6" s="5"><v>${DEFAULT_POLLUTANT_NORMS.so2.pdkSs}</v></c>
      <c r="C6" s="7"><f>'1_Исходные_и_Выбросы'!D43</f><v>${section3.mSo2TonsYear}</v></c>
      <c r="D6" s="7"><f>C6/B6</f><v>${section3.mSo2TonsYear / DEFAULT_POLLUTANT_NORMS.so2.pdkSs}</v></c>
      <c r="E6" s="5"><v>${DEFAULT_POLLUTANT_NORMS.so2.alphaKop}</v></c>
      <c r="F6" s="7"><f>IF(D6&gt;=1, D6^E6, 0)</f><v>${section5.kopRows[1].kopValue}</v></c>
    </row>
    <row r="7">
      <c r="A7" t="inlineStr" s="4"><is><t>Оксид углерода</t></is></c>
      <c r="B7" s="5"><v>${DEFAULT_POLLUTANT_NORMS.co.pdkSs}</v></c>
      <c r="C7" s="7"><f>'1_Исходные_и_Выбросы'!D47</f><v>${section3.mCoTonsYear}</v></c>
      <c r="D7" s="7"><f>C7/B7</f><v>${section3.mCoTonsYear / DEFAULT_POLLUTANT_NORMS.co.pdkSs}</v></c>
      <c r="E7" s="5"><v>${DEFAULT_POLLUTANT_NORMS.co.alphaKop}</v></c>
      <c r="F7" s="7"><f>IF(D7&gt;=1, D7^E7, 0)</f><v>${section5.kopRows[2].kopValue}</v></c>
    </row>
    <row r="8">
      <c r="A8" t="inlineStr" s="4"><is><t>Диоксид азота</t></is></c>
      <c r="B8" s="5"><v>${DEFAULT_POLLUTANT_NORMS.no2.pdkSs}</v></c>
      <c r="C8" s="7"><f>'1_Исходные_и_Выбросы'!D52</f><v>${section3.mNo2TonsYear}</v></c>
      <c r="D8" s="7"><f>C8/B8</f><v>${section3.mNo2TonsYear / DEFAULT_POLLUTANT_NORMS.no2.pdkSs}</v></c>
      <c r="E8" s="5"><v>${DEFAULT_POLLUTANT_NORMS.no2.alphaKop}</v></c>
      <c r="F8" s="7"><f>IF(D8&gt;=1, D8^E8, 0)</f><v>${section5.kopRows[3].kopValue}</v></c>
    </row>
    <row r="9">
      <c r="A9" t="inlineStr" s="2"><is><t>СУММАРНЫЙ КОП</t></is></c>
      <c r="B9" s="4"/>
      <c r="C9" s="4"/>
      <c r="D9" s="4"/>
      <c r="E9" s="4"/>
      <c r="F9" s="7"><f>SUM(F5:F8)</f><v>${section5.kopTotal}</v></c>
    </row>
    <row r="10">
      <c r="A10" t="inlineStr" s="4"><is><t>Категория опасности</t></is></c>
      <c r="B10" t="inlineStr" s="9" s="7"><f>IF(F9&gt;1000000, "I", IF(F9&gt;10000, "II", IF(F9&gt;=1000, "III", "IV")))</f><v>${section5.kopCategory}</v></c>
      <c r="C10" t="inlineStr" s="4"><is><t>Базовая СЗЗ l_0 (м)</t></is></c>
      <c r="D10" s="7"><f>IF(F9&gt;1000000, 1000, IF(F9&gt;10000, 500, IF(F9&gt;=1000, 300, 100)))</f><v>${section5.szzBaseL0}</v></c>
    </row>

    <!-- СЗЗ по 8 румбам -->
    <row r="13">
      <c r="A13" t="inlineStr" s="2"><is><t>2. РАЗМЕРЫ САНИТАРНО-ЗАЩИТНОЙ ЗОНЫ ПО 8 РУМБАМ РОЗЫ ВЕТРОВ</t></is></c>
    </row>
    <row r="14">
      <c r="A14" t="inlineStr" s="3"><is><t>Румб</t></is></c>
      <c r="B14" t="inlineStr" s="3"><is><t>Направление</t></is></c>
      <c r="C14" t="inlineStr" s="3"><is><t>Повторяемость P_p, %</t></is></c>
      <c r="D14" t="inlineStr" s="3"><is><t>Расчетный размер l_p, м</t></is></c>
      <c r="E14" t="inlineStr" s="3"><is><t>Принятый размер СЗЗ, м</t></is></c>
    </row>
    ${section5.szzDirections
      .map(
        (dir, idx) => `
    <row r="${15 + idx}">
      <c r="A${15 + idx}" t="inlineStr" s="9"><is><t>${dir.label}</t></is></c>
      <c r="B${15 + idx}" t="inlineStr" s="4"><is><t>${dir.fullName}</t></is></c>
      <c r="C${15 + idx}" s="5"><v>${dir.Pp}</v></c>
      <c r="D${15 + idx}" s="7"><f>D10*C${15 + idx}/12.5</f><v>${dir.lpCalculated}</v></c>
      <c r="E${15 + idx}" s="7"><f>MAX(D10, D${15 + idx})</f><v>${dir.lpAccepted}</v></c>
    </row>`
      )
      .join('')}

    <!-- ОНД-86 рассеивание -->
    <row r="25">
      <c r="A25" t="inlineStr" s="2"><is><t>3. КОНЦЕНТРАЦИЯ ДОМИНИРУЮЩЕГО ЗВ В ТОЧКЕ (X; Y) ПО ОНД-86</t></is></c>
    </row>
    <row r="26">
      <c r="A26" t="inlineStr" s="4"><is><t>Опасная скорость ветра u_м (м/с)</t></is></c>
      <c r="B26" s="7"><v>${section5.uM}</v></c>
      <c r="C26" t="inlineStr" s="4"><is><t>Расстояние максимума X_м (м)</t></is></c>
      <c r="D26" s="7"><v>${section5.Xm}</v></c>
    </row>
    <row r="27">
      <c r="A27" t="inlineStr" s="4"><is><t>Максимальная концентрация C_м (мг/м³)</t></is></c>
      <c r="B27" s="8"><v>${section5.Cm}</v></c>
      <c r="C27" t="inlineStr" s="4"><is><t>Фон C_ф (мг/м³)</t></is></c>
      <c r="D27" s="8"><v>${section5.cFonDominant}</v></c>
    </row>
    <row r="28">
      <c r="A28" t="inlineStr" s="4"><is><t>Коэффициент S_1 на оси (X)</t></is></c>
      <c r="B28" s="8"><v>${section5.S1}</v></c>
      <c r="C28" t="inlineStr" s="4"><is><t>Концентрация на оси C_x (мг/м³)</t></is></c>
      <c r="D28" s="8"><f>B28*B27</f><v>${section5.Cx}</v></c>
    </row>
    <row r="29">
      <c r="A29" t="inlineStr" s="4"><is><t>Коэффициент S_2 поперечный (Y)</t></is></c>
      <c r="B29" s="8"><v>${section5.S2}</v></c>
      <c r="C29" t="inlineStr" s="4"><is><t>Концентрация в точке C_y (мг/м³)</t></is></c>
      <c r="D29" s="8"><f>B29*D28</f><v>${section5.Cy}</v></c>
    </row>
    <row r="30">
      <c r="A30" t="inlineStr" s="2"><is><t>ИТОГОВАЯ ДЕЙСТВУЮЩАЯ КОНЦЕНТРАЦИЯ C_действ (мг/м³)</t></is></c>
      <c r="B30" s="8"><f>D29+D27</f><v>${section5.cEffectivePoint}</v></c>
      <c r="C30" t="inlineStr" s="4"><is><t>ПДК_мр доминирующего ЗВ (мг/м³)</t></is></c>
      <c r="D30" s="8"><v>${section5.pdkDominant}</v></c>
    </row>
  `;
  zip.file('xl/worksheets/sheet3.xml', createWorksheetXml([32, 16, 24, 18, 18, 18], sheet3Rows));

  // ==========================================
  // ЛИСТ 4: 4_Разделы6_7_Экономика
  // ==========================================
  const sheet4Rows = `
    <row r="1">
      <c r="A1" t="inlineStr" s="1"><is><t>РАЗДЕЛЫ 6 И 7: ЭКОНОМИЧЕСКИЙ УЩЕРБ И ЭФФЕКТИВНОСТЬ ПРИРОДООХРАННЫХ МЕРОПРИЯТИЙ</t></is></c>
    </row>
    <row r="3">
      <c r="A3" t="inlineStr" s="2"><is><t>1. ЭКОНОМИЧЕСКИЙ УЩЕРБ БЕЗ ОЧИСТКИ (η_з = 0) И С ОЧИСТКОЙ (η_з = ${fmtNum(input.etaZ, 2)})</t></is></c>
    </row>
    <row r="4">
      <c r="A4" t="inlineStr" s="3"><is><t>Загрязняющее вещество</t></is></c>
      <c r="B4" t="inlineStr" s="3"><is><t>Ущерб У_в (η=0), у.е.</t></is></c>
      <c r="C4" t="inlineStr" s="3"><is><t>Налог У_н,в, у.е.</t></is></c>
      <c r="D4" t="inlineStr" s="3"><is><t>Штраф У_ш,в, у.е.</t></is></c>
      <c r="E4" t="inlineStr" s="3"><is><t>∑У_в,полн, у.е.</t></is></c>
      <c r="F4" t="inlineStr" s="3"><is><t>Ущерб У_ф (η_з), у.е.</t></is></c>
      <c r="G4" t="inlineStr" s="3"><is><t>Налог У_н,ф, у.е.</t></is></c>
      <c r="H4" t="inlineStr" s="3"><is><t>Штраф У_ш,ф, у.е.</t></is></c>
      <c r="I4" t="inlineStr" s="3"><is><t>∑У_ф,полн, у.е.</t></is></c>
    </row>
    ${section6.rows
      .map(
        (r, idx) => `
    <row r="${5 + idx}">
      <c r="A${5 + idx}" t="inlineStr" s="4"><is><t>${r.name}</t></is></c>
      <c r="B${5 + idx}" s="7"><v>${r.damagePossibleU}</v></c>
      <c r="C${5 + idx}" s="7"><v>${r.taxPossibleUn}</v></c>
      <c r="D${5 + idx}" s="7"><v>${r.finePossibleUsh}</v></c>
      <c r="E${5 + idx}" s="7"><f>SUM(B${5 + idx}:D${5 + idx})</f><v>${r.totalPossibleDamage}</v></c>
      <c r="F${5 + idx}" s="7"><v>${r.damageActualU}</v></c>
      <c r="G${5 + idx}" s="7"><v>${r.taxActualUn}</v></c>
      <c r="H${5 + idx}" s="7"><v>${r.fineActualUsh}</v></c>
      <c r="I${5 + idx}" s="7"><f>SUM(F${5 + idx}:H${5 + idx})</f><v>${r.totalActualDamage}</v></c>
    </row>`
      )
      .join('')}
    <row r="9">
      <c r="A9" t="inlineStr" s="2"><is><t>ИТОГО ПО КОТЕЛЬНОЙ</t></is></c>
      <c r="B9" s="7"><f>SUM(B5:B8)</f><v>${section6.sumDamagePossibleU}</v></c>
      <c r="C9" s="7"><f>SUM(C5:C8)</f><v>${section6.sumTaxPossibleUn}</v></c>
      <c r="D9" s="7"><f>SUM(D5:D8)</f><v>${section6.sumFinePossibleUsh}</v></c>
      <c r="E9" s="7"><f>SUM(E5:E8)</f><v>${section6.totalPossibleDamageFull}</v></c>
      <c r="F9" s="7"><f>SUM(F5:F8)</f><v>${section6.sumDamageActualU}</v></c>
      <c r="G9" s="7"><f>SUM(G5:G8)</f><v>${section6.sumTaxActualUn}</v></c>
      <c r="H9" s="7"><f>SUM(H5:H8)</f><v>${section6.sumFineActualUsh}</v></c>
      <c r="I9" s="7"><f>SUM(I5:I8)</f><v>${section6.totalActualDamageFull}</v></c>
    </row>
    <row r="11">
      <c r="A11" t="inlineStr" s="2"><is><t>ПРЕДОТВРАЩЕННЫЙ УЩЕРБ У_пред (у.е./год)</t></is></c>
      <c r="B11" s="7"><f>E9-I9</f><v>${section6.preventedDamageTotal}</v></c>
    </row>

    <!-- Раздел 7 -->
    <row r="14">
      <c r="A14" t="inlineStr" s="2"><is><t>2. ЭКОНОМИЧЕСКАЯ ЭФФЕКТИВНОСТЬ ПРИРОДООХРАННЫХ МЕРОПРИЯТИЙ</t></is></c>
    </row>
    <row r="15">
      <c r="A15" t="inlineStr" s="4"><is><t>Потеря давления в аппарате P (Па)</t></is></c>
      <c r="B15" s="5"><v>${input.pressureDropPa}</v></c>
    </row>
    <row r="16">
      <c r="A16" t="inlineStr" s="4"><is><t>Коэффициент запаса мощности k</t></is></c>
      <c r="B16" s="5"><v>${input.fanReserveK}</v></c>
    </row>
    <row r="17">
      <c r="A17" t="inlineStr" s="4"><is><t>Установленная мощность дымососа N_у (кВт)</t></is></c>
      <c r="B17" s="7"><f>('2_Раздел4_Анализ_НДВ'!D5*B15*B16)/1000</f><v>${section7.installedPowerNuKw}</v></c>
    </row>
    <row r="18">
      <c r="A18" t="inlineStr" s="4"><is><t>Годовое потребление электроэнергии N_г (кВт·ч/год)</t></is></c>
      <c r="B18" s="7"><f>B17*'1_Исходные_и_Выбросы'!D7</f><v>${section7.annualEnergyNgKwh}</v></c>
    </row>
    <row r="19">
      <c r="A19" t="inlineStr" s="4"><is><t>Стоимость электроэнергии C_эл (у.е./кВт·ч)</t></is></c>
      <c r="B19" s="5"><v>${input.electricityCost}</v></c>
    </row>
    <row r="20">
      <c r="A20" t="inlineStr" s="4"><is><t>Затраты на электроэнергию З_э (у.е./год)</t></is></c>
      <c r="B20" s="7"><f>B18*B19</f><v>${section7.energyCostZe}</v></c>
    </row>
    <row r="21">
      <c r="A21" t="inlineStr" s="4"><is><t>Капитальные затраты на золоуловитель З_кап (у.е.)</t></is></c>
      <c r="B21" s="5"><v>${input.capitalCostCap}</v></c>
    </row>
    <row r="22">
      <c r="A22" t="inlineStr" s="4"><is><t>Амортизационные отчисления З_а (у.е./год)</t></is></c>
      <c r="B22" s="7"><f>B21*0.027</f><v>${section7.amortizationCostZa}</v></c>
    </row>
    <row r="23">
      <c r="A23" t="inlineStr" s="4"><is><t>Затраты на ремонт З_р (у.е./год)</t></is></c>
      <c r="B23" s="7"><f>B21*0.0333</f><v>${section7.repairCostZr}</v></c>
    </row>
    <row r="24">
      <c r="A24" t="inlineStr" s="2"><is><t>ТЕКУЩИЕ ЭКСПЛУАТАЦИОННЫЕ ЗАТРАТЫ З_тек (у.е./год)</t></is></c>
      <c r="B24" s="7"><f>B20+B22+B23</f><v>${section7.totalCurrentCostsZtek}</v></c>
    </row>
    <row r="25">
      <c r="A25" t="inlineStr" s="2"><is><t>ОБЩИЙ ЭКОНОМИЧЕСКИЙ ЭФФЕКТ Э_о (у.е./год)</t></is></c>
      <c r="B25" s="7"><f>B11-B24</f><v>${section7.overallEconomicEffectEo}</v></c>
    </row>
    <row r="26">
      <c r="A26" t="inlineStr" s="2"><is><t>ЧИСТАЯ ЭКОНОМИЧЕСКАЯ ЭФФЕКТИВНОСТЬ Э_х (у.е./год)</t></is></c>
      <c r="B26" s="7"><f>B25-B21*0.12</f><v>${section7.netEconomicEfficiencyEx}</v></c>
    </row>
  `;
  zip.file('xl/worksheets/sheet4.xml', createWorksheetXml([32, 16, 16, 16, 18, 16, 16, 16, 18], sheet4Rows));

  // ==========================================
  // ЛИСТ 5: 5_База_Топливо_Табл6_12
  // ==========================================
  const sheet5Rows = `
    <row r="1">
      <c r="A1" t="inlineStr" s="1"><is><t>ТАБЛИЦА 6.12: ХАРАКТЕРИСТИКИ ОСНОВНЫХ ВИДОВ ТОПЛИВА (Хрусталев Б.М., с. 475–477)</t></is></c>
    </row>
    <row r="3">
      <c r="A3" t="inlineStr" s="3"><is><t>Бассейн / Месторождение</t></is></c>
      <c r="B3" t="inlineStr" s="3"><is><t>Марка</t></is></c>
      <c r="C3" t="inlineStr" s="3"><is><t>W^p, %</t></is></c>
      <c r="D3" t="inlineStr" s="3"><is><t>A^p, %</t></is></c>
      <c r="E3" t="inlineStr" s="3"><is><t>S^p, %</t></is></c>
      <c r="F3" t="inlineStr" s="3"><is><t>Q_н^p, МДж/кг</t></is></c>
      <c r="G3" t="inlineStr" s="3"><is><t>L_г^0, м³/кг</t></is></c>
      <c r="H3" t="inlineStr" s="3"><is><t>η'_SO2</t></is></c>
      <c r="I3" t="inlineStr" s="3"><is><t>Кривая NO2</t></is></c>
    </row>
    ${FUEL_DATABASE.map(
      (f, idx) => `
    <row r="${4 + idx}">
      <c r="A${4 + idx}" t="inlineStr" s="4"><is><t>${f.basin}</t></is></c>
      <c r="B${4 + idx}" t="inlineStr" s="9"><is><t>${f.mark}</t></is></c>
      <c r="C${4 + idx}" s="5"><v>${f.Wp}</v></c>
      <c r="D${4 + idx}" s="5"><v>${f.Ap}</v></c>
      <c r="E${4 + idx}" s="5"><v>${f.Sp}</v></c>
      <c r="F${4 + idx}" s="5"><v>${f.Qn}</v></c>
      <c r="G${4 + idx}" s="5"><v>${f.L0g}</v></c>
      <c r="H${4 + idx}" s="5"><v>${f.etaSO2Primary}</v></c>
      <c r="I${4 + idx}" s="9"><v>${f.no2CurveGroup}</v></c>
    </row>`
    ).join('')}
  `;
  zip.file('xl/worksheets/sheet5.xml', createWorksheetXml([28, 12, 10, 10, 10, 14, 14, 10, 12], sheet5Rows));

  // ==========================================
  // ЛИСТ 6: 6_База_Топки_Золоуловители
  // ==========================================
  const sheet6Rows = `
    <row r="1">
      <c r="A1" t="inlineStr" s="1"><is><t>ТАБЛИЦЫ 6.13, 6.14: ХАРАКТЕРИСТИКИ ТОПОЧНЫХ УСТРОЙСТВ</t></is></c>
    </row>
    <row r="3">
      <c r="A3" t="inlineStr" s="3"><is><t>Тип топки</t></is></c>
      <c r="B3" t="inlineStr" s="3"><is><t>f (унос)</t></is></c>
      <c r="C3" t="inlineStr" s="3"><is><t>K_CO</t></is></c>
      <c r="D3" t="inlineStr" s="3"><is><t>α</t></is></c>
      <c r="E3" t="inlineStr" s="3"><is><t>q_3, %</t></is></c>
      <c r="F3" t="inlineStr" s="3"><is><t>q_4, %</t></is></c>
      <c r="G3" t="inlineStr" s="3"><is><t>R</t></is></c>
    </row>
    ${FURNACE_DATABASE.map(
      (fn, idx) => `
    <row r="${4 + idx}">
      <c r="A${4 + idx}" t="inlineStr" s="4"><is><t>${fn.name}</t></is></c>
      <c r="B${4 + idx}" s="6"><v>${fn.f}</v></c>
      <c r="C${4 + idx}" s="5"><v>${fn.Kco}</v></c>
      <c r="D${4 + idx}" s="5"><v>${fn.alpha}</v></c>
      <c r="E${4 + idx}" s="5"><v>${fn.q3}</v></c>
      <c r="F${4 + idx}" s="5"><v>${fn.q4}</v></c>
      <c r="G${4 + idx}" s="5"><v>${fn.R}</v></c>
    </row>`
    ).join('')}

    <row r="${FURNACE_DATABASE.length + 6}">
      <c r="A${FURNACE_DATABASE.length + 6}" t="inlineStr" s="1"><is><t>ТАБЛИЦА 6.10: ХАРАКТЕРИСТИКИ ЗОЛОУЛОВИТЕЛЕЙ</t></is></c>
    </row>
    <row r="${FURNACE_DATABASE.length + 8}">
      <c r="A${FURNACE_DATABASE.length + 8}" t="inlineStr" s="3"><is><t>Тип золоуловителя</t></is></c>
      <c r="B${FURNACE_DATABASE.length + 8}" t="inlineStr" s="3"><is><t>Диапазон η_з</t></is></c>
      <c r="C${FURNACE_DATABASE.length + 8}" t="inlineStr" s="3"><is><t>Принятое η_з</t></is></c>
      <c r="D${FURNACE_DATABASE.length + 8}" t="inlineStr" s="3"><is><t>η''_SO2</t></is></c>
      <c r="E${FURNACE_DATABASE.length + 8}" t="inlineStr" s="3"><is><t>Сопротивление P, Па</t></is></c>
    </row>
    ${ASH_COLLECTOR_DATABASE.map(
      (c, idx) => `
    <row r="${FURNACE_DATABASE.length + 9 + idx}">
      <c r="A${FURNACE_DATABASE.length + 9 + idx}" t="inlineStr" s="4"><is><t>${c.name}</t></is></c>
      <c r="B${FURNACE_DATABASE.length + 9 + idx}" t="inlineStr" s="9"><is><t>${c.rangeText}</t></is></c>
      <c r="C${FURNACE_DATABASE.length + 9 + idx}" s="5"><v>${c.defaultEtaZ}</v></c>
      <c r="D${FURNACE_DATABASE.length + 9 + idx}" s="5"><v>${c.etaSO2Secondary}</v></c>
      <c r="E${FURNACE_DATABASE.length + 9 + idx}" s="5"><v>${c.pressureDropPa}</v></c>
    </row>`
    ).join('')}
  `;
  zip.file('xl/worksheets/sheet6.xml', createWorksheetXml([36, 14, 10, 10, 10, 10, 10], sheet6Rows));

  // ==========================================
  // ЛИСТ 7: 7_База_Климат_Городов
  // ==========================================
  const sheet7Rows = `
    <row r="1">
      <c r="A1" t="inlineStr" s="1"><is><t>СПРАВОЧНИК КЛИМАТИЧЕСКИХ ДАННЫХ 50 ГОРОДОВ (РОССИЯ, БЕЛАРУСЬ, УКРАИНА, МОЛДОВА)</t></is></c>
    </row>
    <row r="3">
      <c r="A3" t="inlineStr" s="3"><is><t>Город</t></is></c>
      <c r="B3" t="inlineStr" s="3"><is><t>Страна</t></is></c>
      <c r="C3" t="inlineStr" s="3"><is><t>Регион</t></is></c>
      <c r="D3" t="inlineStr" s="3"><is><t>A</t></is></c>
      <c r="E3" t="inlineStr" s="3"><is><t>t_в, °C</t></is></c>
      <c r="F3" t="inlineStr" s="3"><is><t>η_р</t></is></c>
      <c r="G3" t="inlineStr" s="3"><is><t>С (%)</t></is></c>
      <c r="H3" t="inlineStr" s="3"><is><t>СВ (%)</t></is></c>
      <c r="I3" t="inlineStr" s="3"><is><t>В (%)</t></is></c>
      <c r="J3" t="inlineStr" s="3"><is><t>ЮВ (%)</t></is></c>
      <c r="K3" t="inlineStr" s="3"><is><t>Ю (%)</t></is></c>
      <c r="L3" t="inlineStr" s="3"><is><t>ЮЗ (%)</t></is></c>
      <c r="M3" t="inlineStr" s="3"><is><t>З (%)</t></is></c>
      <c r="N3" t="inlineStr" s="3"><is><t>СЗ (%)</t></is></c>
    </row>
    ${CITY_CLIMATE_PRESETS.map(
      (c, idx) => `
    <row r="${4 + idx}">
      <c r="A${4 + idx}" t="inlineStr" s="4"><is><t>${c.city}</t></is></c>
      <c r="B${4 + idx}" t="inlineStr" s="9"><is><t>${c.country}</t></is></c>
      <c r="C${4 + idx}" t="inlineStr" s="4"><is><t>${c.region}</t></is></c>
      <c r="D${4 + idx}" s="5"><v>${c.A}</v></c>
      <c r="E${4 + idx}" s="5"><v>${c.tAir}</v></c>
      <c r="F${4 + idx}" s="5"><v>${c.etaRelief}</v></c>
      <c r="G${4 + idx}" s="5"><v>${c.windRose.N}</v></c>
      <c r="H${4 + idx}" s="5"><v>${c.windRose.NE}</v></c>
      <c r="I${4 + idx}" s="5"><v>${c.windRose.E}</v></c>
      <c r="J${4 + idx}" s="5"><v>${c.windRose.SE}</v></c>
      <c r="K${4 + idx}" s="5"><v>${c.windRose.S}</v></c>
      <c r="L${4 + idx}" s="5"><v>${c.windRose.SW}</v></c>
      <c r="M${4 + idx}" s="5"><v>${c.windRose.W}</v></c>
      <c r="N${4 + idx}" s="5"><v>${c.windRose.NW}</v></c>
    </row>`
    ).join('')}
  `;
  zip.file('xl/worksheets/sheet7.xml', createWorksheetXml([20, 14, 24, 8, 10, 8, 8, 8, 8, 8, 8, 8, 8, 8], sheet7Rows));

  return await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });
}
