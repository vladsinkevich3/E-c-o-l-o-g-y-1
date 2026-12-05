import {
  ASH_COLLECTOR_DATABASE,
  CITY_CLIMATE_PRESETS,
  DEFAULT_POLLUTANT_NORMS,
  FUEL_DATABASE,
  FURNACE_DATABASE,
} from '../data/referenceData';
import { CourseworkCalculationResult, fmtNum } from './calculations';

export const EXCEL_EXPORT_PASSWORD = 'V123654';
export const WORD_EXPORT_PASSWORD = '1111304';

export type ExportFormatType = 'excel' | 'word';

export { generateExcelXlsx } from './xlsxGenerator';
export { generateWordDocx } from './docxGenerator';

export function triggerFileDownloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

export function verifyExportPassword(format: ExportFormatType, passwordInput: string): boolean {
  const trimmed = passwordInput.trim();
  if (format === 'excel') {
    return trimmed === EXCEL_EXPORT_PASSWORD;
  }
  return trimmed === WORD_EXPORT_PASSWORD;
}

function escapeXml(str: string | number): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Экспорт полного расчета курсовой работы в многолистовую книгу Microsoft Excel (SpreadsheetML .xls)
 * ВСЕ ВЫЧИСЛЕНИЯ ВЫПОЛНЕНЫ ЖИВЫМИ ФОРМУЛАМИ EXCEL (ss:Formula в R1C1),
 * А ТАКЖЕ ЗАГРУЖЕНЫ ВСЕ БАЗЫ ДАННЫХ (Топливо, Топки, Золоуловители, ПДК, 50 городов).
 */
export function generateExcelWorkbookXml(res: CourseworkCalculationResult): string {
  const { input, section3, section4, section5, section6, section7, etaComparison } = res;
  const ashRow4 = section4.pollutants.find((p) => p.id === 'ash')!;
  const so2Row4 = section4.pollutants.find((p) => p.id === 'so2')!;
  const coRow4 = section4.pollutants.find((p) => p.id === 'co')!;
  const no2Row4 = section4.pollutants.find((p) => p.id === 'no2')!;
  const sumRow4 = section4.pollutants.find((p) => p.id === 'summation')!;

  const domRowIndexOnSheet2 =
    section4.dominantPollutant.id === 'ash'
      ? 17
      : section4.dominantPollutant.id === 'so2'
        ? 18
        : section4.dominantPollutant.id === 'co'
          ? 19
          : section4.dominantPollutant.id === 'no2'
            ? 20
            : 21;

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:html="http://www.w3.org/TR/REC-html40">
 <DocumentProperties xmlns="urn:schemas-microsoft-com:office:office">
  <Author>${escapeXml(input.studentName)}</Author>
  <Title>Курсовая работа: Инженерная экология (${escapeXml(input.cityName)}, ${escapeXml(input.fuelMark)})</Title>
 </DocumentProperties>
 <Styles>
  <Style ss:ID="Default" ss:Name="Normal">
   <Alignment ss:Vertical="Center"/>
   <Font ss:FontName="Times New Roman" ss:Size="11"/>
  </Style>
  <Style ss:ID="Title">
   <Font ss:FontName="Times New Roman" ss:Size="13" ss:Bold="1"/>
   <Alignment ss:Vertical="Center"/>
  </Style>
  <Style ss:ID="SectionHeader">
   <Font ss:FontName="Times New Roman" ss:Size="11" ss:Bold="1" ss:Color="#1E3A8A"/>
   <Interior ss:Color="#DBEAFE" ss:Pattern="Solid"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/>
   </Borders>
  </Style>
  <Style ss:ID="TableHeader">
   <Font ss:FontName="Times New Roman" ss:Size="10" ss:Bold="1"/>
   <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>
   <Interior ss:Color="#E2E8F0" ss:Pattern="Solid"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/>
   </Borders>
  </Style>
  <Style ss:ID="CellText">
   <Font ss:FontName="Times New Roman" ss:Size="11"/>
   <Alignment ss:Vertical="Center" ss:WrapText="1"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/>
   </Borders>
  </Style>
  <Style ss:ID="InputNum">
   <Font ss:FontName="Times New Roman" ss:Size="11" ss:Bold="1" ss:Color="#065F46"/>
   <Alignment ss:Horizontal="Right" ss:Vertical="Center"/>
   <Interior ss:Color="#ECFDF5" ss:Pattern="Solid"/>
   <NumberFormat ss:Format="0.00"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/>
   </Borders>
  </Style>
  <Style ss:ID="InputNum4">
   <Font ss:FontName="Times New Roman" ss:Size="11" ss:Bold="1" ss:Color="#065F46"/>
   <Alignment ss:Horizontal="Right" ss:Vertical="Center"/>
   <Interior ss:Color="#ECFDF5" ss:Pattern="Solid"/>
   <NumberFormat ss:Format="0.0000"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/>
   </Borders>
  </Style>
  <Style ss:ID="FormulaNum">
   <Font ss:FontName="Times New Roman" ss:Size="11" ss:Bold="1" ss:Color="#1E3A8A"/>
   <Alignment ss:Horizontal="Right" ss:Vertical="Center"/>
   <Interior ss:Color="#EFF6FF" ss:Pattern="Solid"/>
   <NumberFormat ss:Format="0.00"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/>
   </Borders>
  </Style>
  <Style ss:ID="FormulaNum4">
   <Font ss:FontName="Times New Roman" ss:Size="11" ss:Bold="1" ss:Color="#1E3A8A"/>
   <Alignment ss:Horizontal="Right" ss:Vertical="Center"/>
   <Interior ss:Color="#EFF6FF" ss:Pattern="Solid"/>
   <NumberFormat ss:Format="0.0000"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/>
   </Borders>
  </Style>
 </Styles>

 <!-- ======================================================================= -->
 <!-- ЛИСТ 1: ИСХОДНЫЕ ДАННЫЕ (РЕДАКТИРУЕМЫЕ) И РАЗДЕЛ 3 (ФОРМУЛЫ EXCEL)      -->
 <!-- ======================================================================= -->
 <Worksheet ss:Name="1_Исходные_и_Выбросы">
  <Table ss:DefaultRowHeight="19">
   <Column ss:Width="280"/>
   <Column ss:Width="95"/>
   <Column ss:Width="115"/>
   <Column ss:Width="85"/>
   <Column ss:Width="330"/>
   <Row ss:Index="1" ss:Height="24">
    <Cell ss:StyleID="Title"><Data ss:Type="String">Эколого-экономическое обоснование проектируемого промышленного объекта (${escapeXml(input.cityName)})</Data></Cell>
   </Row>
   <Row ss:Index="2">
    <Cell><Data ss:Type="String">Зеленые ячейки (Столбец C) — редактируемые исходные данные. Голубые ячейки — автоматический пересчет по формулам Excel.</Data></Cell>
   </Row>
   <Row ss:Index="4" ss:Height="22">
    <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">1. ИСХОДНЫЕ ДАННЫЕ НА ПРОЕКТИРОВАНИЕ (ИЗМЕНЯЙТЕ ЗНАЧЕНИЯ В СТОЛБЦЕ C)</Data></Cell>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
   </Row>
   <Row ss:Index="5" ss:Height="22">
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Наименование показателя</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Обозначение</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Значение</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Ед. изм.</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Источник / Формула</Data></Cell>
   </Row>
   <Row ss:Index="6">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Место строительства объекта</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Город</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(input.cityName)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">—</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">См. лист 7_База_Климат_Городов</Data></Cell>
   </Row>
   <Row ss:Index="7">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Топливо и тип топки</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Марка</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(input.fuelMark)} (${escapeXml(input.fuelBasin)})</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">—</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">См. лист 5_База_Топливо_Табл6_12</Data></Cell>
   </Row>
   <Row ss:Index="8">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Годовой расход топлива</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">B_т</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.BtYearTons}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">т/год</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">По заданию (ячейка C8)</Data></Cell>
   </Row>
   <Row ss:Index="9">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Годовой фонд рабочего времени</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">τ</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.tauHours}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">ч/год</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">По заданию (ячейка C9)</Data></Cell>
   </Row>
   <Row ss:Index="10">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Влажность рабочего топлива</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">W^p</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.Wp}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">%</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Таблица 6.12 (с. 475)</Data></Cell>
   </Row>
   <Row ss:Index="11">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Зольность рабочего топлива</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">A^p</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.Ap}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">%</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Таблица 6.12 (с. 475)</Data></Cell>
   </Row>
   <Row ss:Index="12">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Содержание серы в рабочем топливе</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">S^p</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.Sp}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">%</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Таблица 6.12 (с. 475)</Data></Cell>
   </Row>
   <Row ss:Index="13">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Низшая теплота сгорания рабочего топлива</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Q_н^p</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.Qn}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">МДж/кг</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Таблица 6.12 (с. 475)</Data></Cell>
   </Row>
   <Row ss:Index="14">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Теоретический объем сухих дымовых газов</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">L_г^0</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.L0g}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">м³/кг</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Таблица 6.12 (с. 475)</Data></Cell>
   </Row>
   <Row ss:Index="15">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Коэффициент уноса золы дымовыми газами</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">f</Data></Cell>
    <Cell ss:StyleID="InputNum4"><Data ss:Type="Number">${input.fAsh}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">—</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Таблицы 6.13, 6.14 (с. 478)</Data></Cell>
   </Row>
   <Row ss:Index="16">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Коэффициент избытка воздуха в топке</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">α</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.alphaAir}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">—</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Таблица 6.14 (с. 479)</Data></Cell>
   </Row>
   <Row ss:Index="17">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Потери от химической неполноты сгорания</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">q_3</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.q3}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">%</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Таблица 6.14 (с. 479)</Data></Cell>
   </Row>
   <Row ss:Index="18">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Потери от механической неполноты сгорания</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">q_4</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.q4}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">%</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Таблица 6.14 (с. 479)</Data></Cell>
   </Row>
   <Row ss:Index="19">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Коэффициент доли потерь с оксидом углерода</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">R</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.Rco}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">—</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Твердое=1,0; Мазут=0,65; Газ=0,5 (с. 479)</Data></Cell>
   </Row>
   <Row ss:Index="20">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Степень очистки золоуловителя</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">η_з</Data></Cell>
    <Cell ss:StyleID="InputNum4"><Data ss:Type="Number">${input.etaZ}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">доли ед.</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Таблица 6.10 (${escapeXml(input.ashCollectorName)})</Data></Cell>
   </Row>
   <Row ss:Index="21">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Доля связывания SO₂ летучей золой в котле</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">η'_SO2</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.etaSO2Primary}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">доли ед.</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Хрусталев Б.М., с. 478</Data></Cell>
   </Row>
   <Row ss:Index="22">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Доля улавливания SO₂ в золоуловителе</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">η''_SO2</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.etaSO2Secondary}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">доли ед.</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Сухой=0; Мокрый=0,05..0,20 (с. 478)</Data></Cell>
   </Row>
   <Row ss:Index="23">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Удельный выброс оксидов азота (по рис. 6.2)</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">K_NO2</Data></Cell>
    <Cell ss:StyleID="InputNum4"><Data ss:Type="Number">${Number(section3.effectiveKno2.toFixed(4))}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">кг/ГДж</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Рис. 6.2 (кривая №${input.no2CurveGroup})</Data></Cell>
   </Row>
   <Row ss:Index="24">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Степень снижения выбросов NO₂</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">β</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.betaNo2}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">доли ед.</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">При отсутствии спец. мероприятий β = 0</Data></Cell>
   </Row>
   <Row ss:Index="25">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Высота дымовой трубы</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">H</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.H}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">м</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">По заданию</Data></Cell>
   </Row>
   <Row ss:Index="26">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Скорость выхода дымовых газов из устья</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">w_0</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.w0}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">м/с</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">По заданию</Data></Cell>
   </Row>
   <Row ss:Index="27">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Температура уходящих дымовых газов</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">t_д</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.tGas}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">°C</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">По заданию</Data></Cell>
   </Row>
   <Row ss:Index="28">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Продольная координата расчетной точки</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">X</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.pointX}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">м</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">По заданию</Data></Cell>
   </Row>
   <Row ss:Index="29">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Поперечная координата расчетной точки</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Y</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.pointY}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">м</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">По заданию</Data></Cell>
   </Row>
   <Row ss:Index="30">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Коэффициент стратификации атмосферы</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">A</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.A}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">—</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">ОНД-86 (${escapeXml(input.cityName)})</Data></Cell>
   </Row>
   <Row ss:Index="31">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Расчетная температура наружного воздуха</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">t_в</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.tAir}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">°C</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">ОНД-86 (${escapeXml(input.cityName)})</Data></Cell>
   </Row>
   <Row ss:Index="32">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Коэффициент рельефа местности</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">η_р</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.etaRelief}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">—</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">ОНД-86</Data></Cell>
   </Row>
   <Row ss:Index="33">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Доля фоновой концентрации от ПДК_мр</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">C_ф / ПДК</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.backgroundRatio}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">доли ед.</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Хрусталев Б.М., с. 499 (0,2 * ПДК_мр)</Data></Cell>
   </Row>

   <Row ss:Index="35" ss:Height="22">
    <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">РАЗДЕЛ 3. РАСЧЕТ КОЛИЧЕСТВА ВЫБРОСОВ ЗВ В АТМОСФЕРУ (ЖИВЫЕ ФОРМУЛЫ EXCEL)</Data></Cell>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
   </Row>
   <Row ss:Index="36">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Секундный расход топлива</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">B_с</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=(R8C3*1000000)/(R9C3*3600)"><Data ss:Type="Number">${section3.BsGs}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">г/с</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=(C8*10^6)/(C9*3600)</Data></Cell>
   </Row>
   <Row ss:Index="37">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Часовой расход топлива</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">B_ч</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=(R8C3*1000)/R9C3"><Data ss:Type="Number">${section3.BhKgh}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">кг/ч</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=(C8*10^3)/C9</Data></Cell>
   </Row>
   <Row ss:Index="38">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Секундный расход топлива в кг/с</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">B_с,кг</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=R36C3/1000"><Data ss:Type="Number">${section3.BsKgs}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">кг/с</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=C36/1000</Data></Cell>
   </Row>
   <Row ss:Index="39">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">3.1 Выброс твердых частиц (золы) с очисткой</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">M_тв</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=R36C3*R11C3*R15C3*(1-R20C3)"><Data ss:Type="Number">${section3.mAshGs}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">г/с</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=B_с * A^p * f * (1 - η_з) [ф. 6.12]</Data></Cell>
   </Row>
   <Row ss:Index="40">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Годовой выброс твердых частиц (золы) с очисткой</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">M'_тв</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=R39C3*R9C3*3600/1000000"><Data ss:Type="Number">${section3.mAshTonsYear}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">т/год</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=M_тв * τ * 3600 * 10^-6 [ф. 6.13]</Data></Cell>
   </Row>
   <Row ss:Index="41">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Выброс золы без очистки (при η_з = 0)</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">M_тв,0</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=R36C3*R11C3*R15C3"><Data ss:Type="Number">${section3.mAshUnpurifiedGs}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">г/с</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=B_с * A^p * f</Data></Cell>
   </Row>
   <Row ss:Index="42">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Годовой выброс золы без очистки (при η_з = 0)</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">M'_тв,0</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=R41C3*R9C3*3600/1000000"><Data ss:Type="Number">${section3.mAshUnpurifiedTonsYear}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">т/год</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=M_тв,0 * τ * 3600 * 10^-6</Data></Cell>
   </Row>
   <Row ss:Index="43">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Выброс золы при η_з = 0,98 (для сравнения)</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">M_тв(0,98)</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=R36C3*R11C3*R15C3*(1-0.98)"><Data ss:Type="Number">${etaComparison.eta098.mAshGs}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">г/с</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=B_с * A^p * f * (1 - 0,98)</Data></Cell>
   </Row>
   <Row ss:Index="44">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Годовой выброс золы при η_з = 0,98</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">M'_тв(0,98)</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=R43C3*R9C3*3600/1000000"><Data ss:Type="Number">${etaComparison.eta098.mAshTonsYear}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">т/год</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=M_тв(0,98) * τ * 3600 * 10^-6</Data></Cell>
   </Row>
   <Row ss:Index="45">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">3.2 Выброс диоксида серы (SO₂)</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">M_SO2</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=0.02*R36C3*R12C3*(1-R21C3)*(1-R22C3)"><Data ss:Type="Number">${section3.mSo2Gs}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">г/с</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=0,02 * B_с * S^p * (1 - η'_SO2) * (1 - η''_SO2) [ф. 6.15]</Data></Cell>
   </Row>
   <Row ss:Index="46">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Годовой выброс диоксида серы (SO₂)</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">M'_SO2</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=R45C3*R9C3*3600/1000000"><Data ss:Type="Number">${section3.mSo2TonsYear}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">т/год</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=M_SO2 * τ * 3600 * 10^-6</Data></Cell>
   </Row>
   <Row ss:Index="47">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">3.3 Выход оксида углерода на единицу топлива</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">C_CO</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=R17C3*R19C3*R13C3"><Data ss:Type="Number">${section3.cCoKgTon}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">кг/т</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=q_3 * R * Q_н^p [ф. 6.17]</Data></Cell>
   </Row>
   <Row ss:Index="48">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Выброс оксида углерода (CO)</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">M_CO</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=0.001*R36C3*R47C3*(1-R18C3/100)"><Data ss:Type="Number">${section3.mCoGs}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">г/с</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=0,001 * B_с * C_CO * (1 - q_4/100) [ф. 6.16]</Data></Cell>
   </Row>
   <Row ss:Index="49">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Годовой выброс оксида углерода (CO)</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">M'_CO</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=R48C3*R9C3*3600/1000000"><Data ss:Type="Number">${section3.mCoTonsYear}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">т/год</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=M_CO * τ * 3600 * 10^-6</Data></Cell>
   </Row>
   <Row ss:Index="50">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">3.4 Тепловая мощность топки котла (кВт)</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Q_p</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=(R13C3*1000*R8C3*1000)/(3600*R9C3)"><Data ss:Type="Number">${section3.QpKw}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">кВт</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=(Q_н^p * 10^3 * B_т * 10^3) / (3600 * τ)</Data></Cell>
   </Row>
   <Row ss:Index="51">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Тепловая мощность топки котла (МВт)</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Q_p,МВт</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=R50C3/1000"><Data ss:Type="Number">${section3.QpMw}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">МВт</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=Q_p / 1000</Data></Cell>
   </Row>
   <Row ss:Index="52">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Выброс диоксида азота (NO₂)</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">M_NO2</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=0.001*R36C3*R13C3*R23C3*(1-R24C3)"><Data ss:Type="Number">${section3.mNo2Gs}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">г/с</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=0,001 * B_с * Q_н^p * K_NO2 * (1 - β) [ф. 6.18]</Data></Cell>
   </Row>
   <Row ss:Index="53">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Годовой выброс диоксида азота (NO₂)</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">M'_NO2</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=R52C3*R9C3*3600/1000000"><Data ss:Type="Number">${section3.mNo2TonsYear}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">т/год</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=M_NO2 * τ * 3600 * 10^-6</Data></Cell>
   </Row>
  </Table>
 </Worksheet>

 <!-- ======================================================================= -->
 <!-- ЛИСТ 2: РАЗДЕЛ 4 — АНАЛИЗ ВЫБРОСОВ И РАСЧЕТ НДВ (ФОРМУЛЫ EXCEL)         -->
 <!-- ======================================================================= -->
 <Worksheet ss:Name="2_Раздел4_Анализ_НДВ">
  <Table ss:DefaultRowHeight="19">
   <Column ss:Width="215"/>
   <Column ss:Width="75"/>
   <Column ss:Width="75"/>
   <Column ss:Width="65"/>
   <Column ss:Width="82"/>
   <Column ss:Width="85"/>
   <Column ss:Width="85"/>
   <Column ss:Width="90"/>
   <Column ss:Width="85"/>
   <Column ss:Width="95"/>
   <Column ss:Width="85"/>
   <Column ss:Width="88"/>
   <Row ss:Index="1" ss:Height="24">
    <Cell ss:StyleID="Title"><Data ss:Type="String">РАЗДЕЛ 4. АНАЛИЗ ВЫБРОСОВ ЗАГРЯЗНЯЮЩИХ ВЕЩЕСТВ И РАСЧЕТ НДВ (ФОРМУЛЫ EXCEL)</Data></Cell>
   </Row>
   <Row ss:Index="3" ss:Height="22">
    <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">4.1–4.3 Расчетные аэродинамические параметры дымовой трубы и ОНД-86</Data></Cell>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
   </Row>
   <Row ss:Index="4">
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Параметр</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Обозн.</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Значение</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Ед.</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Формула</Data></Cell>
   </Row>
   <Row ss:Index="5">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Абсолютная температура газов</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">T_д</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=273+'1_Исходные_и_Выбросы'!R27C3"><Data ss:Type="Number">${section4.TgasK}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">К</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=273 + t_д</Data></Cell>
   </Row>
   <Row ss:Index="6">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Объемный расход дымовых газов</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">L_д</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="='1_Исходные_и_Выбросы'!R16C3*'1_Исходные_и_Выбросы'!R14C3*(R5C3/293)*'1_Исходные_и_Выбросы'!R38C3"><Data ss:Type="Number">${section4.LdM3s}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">м³/с</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=α * L_г^0 * (T_д/293) * B_с,кг [ф. 6.57]</Data></Cell>
   </Row>
   <Row ss:Index="7">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Диаметр устья дымовой трубы</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">D</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=SQRT((4*R6C3)/(3.14159265358979*'1_Исходные_и_Выбросы'!R26C3))"><Data ss:Type="Number">${section4.D}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">м</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=SQRT((4*L_д)/(π*w_0)) [ф. 6.62]</Data></Cell>
   </Row>
   <Row ss:Index="8">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Перегрев дымовых газов</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Δt</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=MAX(1,'1_Исходные_и_Выбросы'!R27C3-'1_Исходные_и_Выбросы'!R31C3)"><Data ss:Type="Number">${section4.deltaT}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">°C</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=t_д - t_в</Data></Cell>
   </Row>
   <Row ss:Index="9">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Параметр выхода газов ОНД-86</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">f</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=1000*('1_Исходные_и_Выбросы'!R26C3^2*R7C3)/('1_Исходные_и_Выбросы'!R25C3^2*R8C3)"><Data ss:Type="Number">${section4.fOnd}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">—</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=1000*(w_0^2*D)/(H^2*Δt)</Data></Cell>
   </Row>
   <Row ss:Index="10">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Параметр скорости ОНД-86</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">v_м</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=0.65*((R6C3*R8C3)/'1_Исходные_и_Выбросы'!R25C3)^(1/3)"><Data ss:Type="Number">${section4.vM}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">м/с</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=0,65 * ((L_д*Δt)/H)^(1/3)</Data></Cell>
   </Row>
   <Row ss:Index="11">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Безразмерный коэффициент m</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">m</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=1/(0.67+0.1*SQRT(R9C3)+0.34*(R9C3^(1/3)))"><Data ss:Type="Number">${section4.mCoeff}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">—</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=1/(0,67 + 0,1*SQRT(f) + 0,34*f^(1/3))</Data></Cell>
   </Row>
   <Row ss:Index="12">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Безразмерный коэффициент n</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">n</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=IF(R10C3&lt;=0.3,3,IF(R10C3&lt;=2,3-SQRT((R10C3-0.3)*(4.36-R10C3)),1))"><Data ss:Type="Number">${section4.nCoeff}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">—</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=3 - SQRT((v_м-0,3)*(4,36-v_м)) при 0,3&lt;v_м&lt;=2</Data></Cell>
   </Row>
   <Row ss:Index="13">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Коэффициент оседания золы</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">F_зола</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=IF('1_Исходные_и_Выбросы'!R20C3&gt;=0.9,2,IF('1_Исходные_и_Выбросы'!R20C3&gt;=0.75,2.5,3))"><Data ss:Type="Number">${section4.sedimentationFAsh}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">—</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Хрусталев Б.М., с. 500 (2,0 / 2,5 / 3,0)</Data></Cell>
   </Row>

   <Row ss:Index="15" ss:Height="22">
    <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">Таблица 4.1 — Анализ выбросов ЗВ, определение доминирующего вещества и расчет НДВ</Data></Cell>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
   </Row>
   <Row ss:Index="16" ss:Height="28">
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Загрязняющее вещество</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">ПДК_мр, мг/м³</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Фон C_ф, мг/м³</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Коэфф. F_i</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Выброс M_i, г/с</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Выброс M'_i, т/год</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Конц. C_i, г/м³</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Расход воздуха L_п, м³/с</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Параметр R_i</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Параметр П_i = L_п·R_i</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">НДВ_i, г/с</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">НДВ'_i, т/год</Data></Cell>
   </Row>

   <!-- Row 17: Зола -->
   <Row ss:Index="17">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(ashRow4.name)}</Data></Cell>
    <Cell ss:StyleID="InputNum4"><Data ss:Type="Number">${ashRow4.pdkMr}</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="='1_Исходные_и_Выбросы'!R33C3*RC2"><Data ss:Type="Number">${ashRow4.cFon}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=R13C3"><Data ss:Type="Number">${ashRow4.sedimentationF}</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="='1_Исходные_и_Выбросы'!R39C3"><Data ss:Type="Number">${ashRow4.mGs}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=RC5*'1_Исходные_и_Выбросы'!R9C3*3600/1000000"><Data ss:Type="Number">${ashRow4.mTonsYear}</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=RC5/R6C3"><Data ss:Type="Number">${ashRow4.cExitGm3}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=(1000*RC5)/RC2"><Data ss:Type="Number">${ashRow4.lAirRequiredM3s}</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=(R7C3/('1_Исходные_и_Выбросы'!R25C3+R7C3))*(RC7/RC2)"><Data ss:Type="Number">${ashRow4.rDimensionlessG}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=RC8*RC9"><Data ss:Type="Number">${ashRow4.piImpactG}</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=((RC2-RC3)*('1_Исходные_и_Выбросы'!R25C3^2)*((R6C3*R8C3)^(1/3)))/('1_Исходные_и_Выбросы'!R30C3*RC4*R11C3*R12C3*'1_Исходные_и_Выбросы'!R32C3)"><Data ss:Type="Number">${ashRow4.ndvGs}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=RC11*'1_Исходные_и_Выбросы'!R9C3*3600/1000000"><Data ss:Type="Number">${ashRow4.ndvTonsYear}</Data></Cell>
   </Row>

   <!-- Row 18: SO2 -->
   <Row ss:Index="18">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(so2Row4.name)}</Data></Cell>
    <Cell ss:StyleID="InputNum4"><Data ss:Type="Number">${so2Row4.pdkMr}</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="='1_Исходные_и_Выбросы'!R33C3*RC2"><Data ss:Type="Number">${so2Row4.cFon}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">1</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="='1_Исходные_и_Выбросы'!R45C3"><Data ss:Type="Number">${so2Row4.mGs}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=RC5*'1_Исходные_и_Выбросы'!R9C3*3600/1000000"><Data ss:Type="Number">${so2Row4.mTonsYear}</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=RC5/R6C3"><Data ss:Type="Number">${so2Row4.cExitGm3}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=(1000*RC5)/RC2"><Data ss:Type="Number">${so2Row4.lAirRequiredM3s}</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=(R7C3/('1_Исходные_и_Выбросы'!R25C3+R7C3))*(RC7/RC2)"><Data ss:Type="Number">${so2Row4.rDimensionlessG}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=RC8*RC9"><Data ss:Type="Number">${so2Row4.piImpactG}</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=((RC2-RC3)*('1_Исходные_и_Выбросы'!R25C3^2)*((R6C3*R8C3)^(1/3)))/('1_Исходные_и_Выбросы'!R30C3*RC4*R11C3*R12C3*'1_Исходные_и_Выбросы'!R32C3)"><Data ss:Type="Number">${so2Row4.ndvGs}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=RC11*'1_Исходные_и_Выбросы'!R9C3*3600/1000000"><Data ss:Type="Number">${so2Row4.ndvTonsYear}</Data></Cell>
   </Row>

   <!-- Row 19: CO -->
   <Row ss:Index="19">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(coRow4.name)}</Data></Cell>
    <Cell ss:StyleID="InputNum4"><Data ss:Type="Number">${coRow4.pdkMr}</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="='1_Исходные_и_Выбросы'!R33C3*RC2"><Data ss:Type="Number">${coRow4.cFon}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">1</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="='1_Исходные_и_Выбросы'!R48C3"><Data ss:Type="Number">${coRow4.mGs}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=RC5*'1_Исходные_и_Выбросы'!R9C3*3600/1000000"><Data ss:Type="Number">${coRow4.mTonsYear}</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=RC5/R6C3"><Data ss:Type="Number">${coRow4.cExitGm3}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=(1000*RC5)/RC2"><Data ss:Type="Number">${coRow4.lAirRequiredM3s}</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=(R7C3/('1_Исходные_и_Выбросы'!R25C3+R7C3))*(RC7/RC2)"><Data ss:Type="Number">${coRow4.rDimensionlessG}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=RC8*RC9"><Data ss:Type="Number">${coRow4.piImpactG}</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=((RC2-RC3)*('1_Исходные_и_Выбросы'!R25C3^2)*((R6C3*R8C3)^(1/3)))/('1_Исходные_и_Выбросы'!R30C3*RC4*R11C3*R12C3*'1_Исходные_и_Выбросы'!R32C3)"><Data ss:Type="Number">${coRow4.ndvGs}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=RC11*'1_Исходные_и_Выбросы'!R9C3*3600/1000000"><Data ss:Type="Number">${coRow4.ndvTonsYear}</Data></Cell>
   </Row>

   <!-- Row 20: NO2 -->
   <Row ss:Index="20">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(no2Row4.name)}</Data></Cell>
    <Cell ss:StyleID="InputNum4"><Data ss:Type="Number">${no2Row4.pdkMr}</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="='1_Исходные_и_Выбросы'!R33C3*RC2"><Data ss:Type="Number">${no2Row4.cFon}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">1</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="='1_Исходные_и_Выбросы'!R52C3"><Data ss:Type="Number">${no2Row4.mGs}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=RC5*'1_Исходные_и_Выбросы'!R9C3*3600/1000000"><Data ss:Type="Number">${no2Row4.mTonsYear}</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=RC5/R6C3"><Data ss:Type="Number">${no2Row4.cExitGm3}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=(1000*RC5)/RC2"><Data ss:Type="Number">${no2Row4.lAirRequiredM3s}</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=(R7C3/('1_Исходные_и_Выбросы'!R25C3+R7C3))*(RC7/RC2)"><Data ss:Type="Number">${no2Row4.rDimensionlessG}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=RC8*RC9"><Data ss:Type="Number">${no2Row4.piImpactG}</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=((RC2-RC3)*('1_Исходные_и_Выбросы'!R25C3^2)*((R6C3*R8C3)^(1/3)))/('1_Исходные_и_Выбросы'!R30C3*RC4*R11C3*R12C3*'1_Исходные_и_Выбросы'!R32C3)"><Data ss:Type="Number">${no2Row4.ndvGs}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=RC11*'1_Исходные_и_Выбросы'!R9C3*3600/1000000"><Data ss:Type="Number">${no2Row4.ndvTonsYear}</Data></Cell>
   </Row>

   <!-- Row 21: Группа суммации NO2 + SO2 -->
   <Row ss:Index="21">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Группа суммации №7 (NO₂ + SO₂, привед. к NO₂)</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=R20C2"><Data ss:Type="Number">${sumRow4.pdkMr}</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="='1_Исходные_и_Выбросы'!R33C3*RC2"><Data ss:Type="Number">${sumRow4.cFon}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">1</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=R20C5+R18C5*(R20C2/R18C2)"><Data ss:Type="Number">${section4.strictGroup7.mSummationGs}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=RC5*'1_Исходные_и_Выбросы'!R9C3*3600/1000000"><Data ss:Type="Number">${section4.strictGroup7.mSummationTonsYear}</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=RC5/R6C3"><Data ss:Type="Number">${section4.strictGroup7.cSummationGm3}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=(1000*RC5)/RC2"><Data ss:Type="Number">${sumRow4.lAirRequiredM3s}</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=(R7C3/('1_Исходные_и_Выбросы'!R25C3+R7C3))*(RC7/RC2)"><Data ss:Type="Number">${sumRow4.rDimensionlessG}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=RC8*RC9"><Data ss:Type="Number">${sumRow4.piImpactG}</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=((RC2-RC3)*('1_Исходные_и_Выбросы'!R25C3^2)*((R6C3*R8C3)^(1/3)))/('1_Исходные_и_Выбросы'!R30C3*RC4*R11C3*R12C3*'1_Исходные_и_Выбросы'!R32C3)"><Data ss:Type="Number">${sumRow4.ndvGs}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=RC11*'1_Исходные_и_Выбросы'!R9C3*3600/1000000"><Data ss:Type="Number">${sumRow4.ndvTonsYear}</Data></Cell>
   </Row>

   <Row ss:Index="23">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Максимальное значение параметра воздействия П_max, м³/с:</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=MAX(R17C10:R21C10)"><Data ss:Type="Number">${section4.dominantPollutant.piImpactG}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(section4.dominantPollutant.name)}</Data></Cell>
   </Row>
  </Table>
 </Worksheet>

 <!-- ======================================================================= -->
 <!-- ЛИСТ 3: РАЗДЕЛ 5 — КОП, СЗЗ И КОНЦЕНТРАЦИЯ В ТОЧКЕ (ФОРМУЛЫ EXCEL)      -->
 <!-- ======================================================================= -->
 <Worksheet ss:Name="3_Раздел5_КОП_СЗЗ_ОНД86">
  <Table ss:DefaultRowHeight="19">
   <Column ss:Width="230"/>
   <Column ss:Width="95"/>
   <Column ss:Width="95"/>
   <Column ss:Width="95"/>
   <Column ss:Width="95"/>
   <Column ss:Width="110"/>
   <Column ss:Width="125"/>
   <Row ss:Index="1" ss:Height="24">
    <Cell ss:StyleID="Title"><Data ss:Type="String">РАЗДЕЛ 5. КОЭФФИЦИЕНТ ОПАСНОСТИ ПРЕДПРИЯТИЯ (КОП), СЗЗ И РАССЕИВАНИЕ (ФОРМУЛЫ EXCEL)</Data></Cell>
   </Row>
   <Row ss:Index="3" ss:Height="22">
    <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">5.1 Расчет коэффициента опасности предприятия (КОП)</Data></Cell>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
   </Row>
   <Row ss:Index="4" ss:Height="26">
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Вещество</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Выброс M'_i, т/год</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">ПДК_сс,i, мг/м³</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Класс опасности</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Показатель α_i</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">M'_i / ПДК_сс,i</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">КОП_i = (M'_i / ПДК_сс)^α_i</Data></Cell>
   </Row>

   ${section5.kopRows
     .map((r, idx) => {
       const rowNum = 5 + idx;
       const sheet2Row = 17 + idx;
       return `<Row ss:Index="${rowNum}">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(r.name)}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="='2_Раздел4_Анализ_НДВ'!R${sheet2Row}C6"><Data ss:Type="Number">${r.mTonsYear}</Data></Cell>
    <Cell ss:StyleID="InputNum4"><Data ss:Type="Number">${r.pdkSs}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${r.hazardClass}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=IF(RC4=1,1.7,IF(RC4=2,1.3,IF(RC4=3,1.0,0.9)))"><Data ss:Type="Number">${r.alphaKop}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=RC2/RC3"><Data ss:Type="Number">${r.ratioMpdk}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=RC6^RC5"><Data ss:Type="Number">${r.kopValue}</Data></Cell>
   </Row>`;
     })
     .join('\n   ')}

   <Row ss:Index="9">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Суммарный КОП предприятия = SUM(G5:G8)</Data></Cell>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=SUM(R5C7:R8C7)"><Data ss:Type="Number">${section5.kopTotal}</Data></Cell>
   </Row>
   <Row ss:Index="10">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Категория опасности предприятия</Data></Cell>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellText" ss:Formula="=IF(R9C7&gt;1000000,&quot;I&quot;,IF(R9C7&gt;10000,&quot;II&quot;,IF(R9C7&gt;=1000,&quot;III&quot;,&quot;IV&quot;)))"><Data ss:Type="String">${section5.kopCategory}</Data></Cell>
   </Row>
   <Row ss:Index="11">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Нормативный размер СЗЗ l_0, м</Data></Cell>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=IF(R9C7&gt;1000000,1000,IF(R9C7&gt;10000,500,IF(R9C7&gt;=1000,300,100)))"><Data ss:Type="Number">${section5.szzBaseL0}</Data></Cell>
   </Row>

   <Row ss:Index="13" ss:Height="22">
    <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">5.2 Корректировка санитарно-защитной зоны (СЗЗ) по 8 румбам розы ветров</Data></Cell>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
   </Row>
   <Row ss:Index="14" ss:Height="24">
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Румб розы ветров</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Повторяемость P_p, %</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Средняя P_0, %</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Расчетная l_p = l_0·P_p/P_0, м</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Принятая СЗЗ max(l_0; l_p), м</Data></Cell>
   </Row>
   ${section5.szzDirections
     .map((d, idx) => {
       const rIdx = 15 + idx;
       return `<Row ss:Index="${rIdx}">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(d.fullName)} (${escapeXml(d.label)})</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${d.Pp}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">12.5</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=R11C7*RC2/RC3"><Data ss:Type="Number">${d.lpCalculated}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=MAX(R11C7,RC4)"><Data ss:Type="Number">${d.lpAccepted}</Data></Cell>
   </Row>`;
     })
     .join('\n   ')}
   <Row ss:Index="23">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Проверка суммы повторяемости ветров ∑P_p, %</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=SUM(R15C2:R22C2)"><Data ss:Type="Number">100</Data></Cell>
   </Row>

   <Row ss:Index="25" ss:Height="22">
    <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">5.3 Приземная концентрация доминирующего вещества в точке (X, Y) по ОНД-86</Data></Cell>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
   </Row>
   <Row ss:Index="26">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Выброс доминирующего вещества M, г/с</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">M</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="='2_Раздел4_Анализ_НДВ'!R${domRowIndexOnSheet2}C5"><Data ss:Type="Number">${section4.dominantPollutant.mGs}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(section4.dominantPollutant.name)}</Data></Cell>
   </Row>
   <Row ss:Index="27">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Коэффициент оседания доминирующего вещества F</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">F</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="='2_Раздел4_Анализ_НДВ'!R${domRowIndexOnSheet2}C4"><Data ss:Type="Number">${section4.dominantPollutant.sedimentationF}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">—</Data></Cell>
   </Row>
   <Row ss:Index="28">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">ПДК_мр доминирующего вещества, мг/м³</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">ПДК_мр</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="='2_Раздел4_Анализ_НДВ'!R${domRowIndexOnSheet2}C2"><Data ss:Type="Number">${section5.pdkDominant}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">мг/м³</Data></Cell>
   </Row>
   <Row ss:Index="29">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Опасная скорость ветра u_м, м/с</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">u_м</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=IF('2_Раздел4_Анализ_НДВ'!R10C3&lt;=0.5,0.5,IF('2_Раздел4_Анализ_НДВ'!R10C3&lt;=2,'2_Раздел4_Анализ_НДВ'!R10C3,'2_Раздел4_Анализ_НДВ'!R10C3*(1+0.12*SQRT('2_Раздел4_Анализ_НДВ'!R9C3))))"><Data ss:Type="Number">${section5.uM}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">м/с</Data></Cell>
   </Row>
   <Row ss:Index="30">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Безразмерный коэффициент d</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">d</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=IF('2_Раздел4_Анализ_НДВ'!R10C3&lt;=0.5,2.48*(1+0.28*('2_Раздел4_Анализ_НДВ'!R9C3^(1/3))),IF('2_Раздел4_Анализ_НДВ'!R10C3&lt;=2,4.95*'2_Раздел4_Анализ_НДВ'!R10C3*(1+0.28*('2_Раздел4_Анализ_НДВ'!R9C3^(1/3))),7*SQRT('2_Раздел4_Анализ_НДВ'!R10C3)*(1+0.28*('2_Раздел4_Анализ_НДВ'!R9C3^(1/3)))))"><Data ss:Type="Number">${section5.dCoeff}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">—</Data></Cell>
   </Row>
   <Row ss:Index="31">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Расстояние до максимума концентрации X_м, м</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">X_м</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=((5-R27C3)/4)*R30C3*'1_Исходные_и_Выбросы'!R25C3"><Data ss:Type="Number">${section5.Xm}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">м [ф. 6.67]</Data></Cell>
   </Row>
   <Row ss:Index="32">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Максимальная приземная концентрация C_м, мг/м³</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">C_м</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=('1_Исходные_и_Выбросы'!R30C3*R26C3*R27C3*'2_Раздел4_Анализ_НДВ'!R11C3*'2_Раздел4_Анализ_НДВ'!R12C3*'1_Исходные_и_Выбросы'!R32C3)/(('1_Исходные_и_Выбросы'!R25C3^2)*(('2_Раздел4_Анализ_НДВ'!R6C3*'2_Раздел4_Анализ_НДВ'!R8C3)^(1/3)))"><Data ss:Type="Number">${section5.Cm}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">мг/м³ [ф. 6.68]</Data></Cell>
   </Row>
   <Row ss:Index="33">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Относительное расстояние X / X_м</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">X / X_м</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="='1_Исходные_и_Выбросы'!R28C3/R31C3"><Data ss:Type="Number">${section5.xRatio}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">—</Data></Cell>
   </Row>
   <Row ss:Index="34">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Осевой безразмерный коэффициент S_1</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">S_1</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=IF(R33C3&lt;=1,3*(R33C3^4)-8*(R33C3^3)+6*(R33C3^2),1.13/(0.13*(R33C3^2)+1))"><Data ss:Type="Number">${section5.S1}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">—</Data></Cell>
   </Row>
   <Row ss:Index="35">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Концентрация по оси факела C_x = S_1 · C_м, мг/м³</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">C_x</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=R34C3*R32C3"><Data ss:Type="Number">${section5.Cx}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">мг/м³</Data></Cell>
   </Row>
   <Row ss:Index="36">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Поперечный параметр t_y</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">t_y</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=IF(R29C3&lt;=5,(R29C3*('1_Исходные_и_Выбросы'!R29C3^2))/('1_Исходные_и_Выбросы'!R28C3^2),(5*('1_Исходные_и_Выбросы'!R29C3^2))/('1_Исходные_и_Выбросы'!R28C3^2))"><Data ss:Type="Number">${section5.ty}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">—</Data></Cell>
   </Row>
   <Row ss:Index="37">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Поперечный коэффициент S_2</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">S_2</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=1/((1+5*R36C3+12.8*(R36C3^2)+17*(R36C3^3)+45.1*(R36C3^4))^2)"><Data ss:Type="Number">${section5.S2}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">—</Data></Cell>
   </Row>
   <Row ss:Index="38">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Концентрация в точке (X, Y) C_y = S_2 · C_x, мг/м³</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">C_y</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=R37C3*R35C3"><Data ss:Type="Number">${section5.Cy}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">мг/м³</Data></Cell>
   </Row>
   <Row ss:Index="39">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Фоновая концентрация C_ф, мг/м³</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">C_ф</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="='1_Исходные_и_Выбросы'!R33C3*R28C3"><Data ss:Type="Number">${section5.cFonDominant}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">мг/м³</Data></Cell>
   </Row>
   <Row ss:Index="40">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Действующая концентрация C_действ = C_y + C_ф, мг/м³</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">C_действ</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=R38C3+R39C3"><Data ss:Type="Number">${section5.cEffectivePoint}</Data></Cell>
    <Cell ss:StyleID="CellText" ss:Formula="=IF(RC3&lt;=R28C3,&quot;НОРМА СОБЛЮДЕНА (&lt;= ПДК)&quot;,&quot;ПРЕВЫШЕНИЕ ПДК!&quot;)"><Data ss:Type="String">${section5.isPointCompliant ? 'НОРМА СОБЛЮДЕНА (<= ПДК)' : 'ПРЕВЫШЕНИЕ ПДК!'}</Data></Cell>
   </Row>
  </Table>
 </Worksheet>

 <!-- ======================================================================= -->
 <!-- ЛИСТ 4: РАЗДЕЛЫ 6 И 7 — ЭКОНОМИЧЕСКИЙ УЩЕРБ И ЭФФЕКТ (ФОРМУЛЫ EXCEL)    -->
 <!-- ======================================================================= -->
 <Worksheet ss:Name="4_Разделы6_7_Экономика">
  <Table ss:DefaultRowHeight="19">
   <Column ss:Width="215"/>
   <Column ss:Width="88"/>
   <Column ss:Width="82"/>
   <Column ss:Width="85"/>
   <Column ss:Width="95"/>
   <Column ss:Width="95"/>
   <Column ss:Width="95"/>
   <Column ss:Width="95"/>
   <Column ss:Width="105"/>
   <Row ss:Index="1" ss:Height="24">
    <Cell ss:StyleID="Title"><Data ss:Type="String">РАЗДЕЛЫ 6 И 7. РАСЧЕТ ЭКОНОМИЧЕСКОГО УЩЕРБА И ЭФФЕКТИВНОСТИ ГАЗООЧИСТКИ (ФОРМУЛЫ EXCEL)</Data></Cell>
   </Row>

   <Row ss:Index="3" ss:Height="22">
    <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">Экономические нормативы (зеленые ячейки можно редактировать)</Data></Cell>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
   </Row>
   <Row ss:Index="4">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Константа γ, у.е./усл.т</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.econGamma}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Показатель территории δ</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.econDelta}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Кратность штрафа k_ш</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.fineMultiplier}</Data></Cell>
   </Row>
   <Row ss:Index="5">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Поправка рассеивания золы f_зола</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.econFAsh}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Поправка рассеивания газов f_газы</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.econFGas}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Кап. затраты З_кап, у.е.</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.capitalCostCap}</Data></Cell>
   </Row>
   <Row ss:Index="6">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Сопротивление аппарата P, Па</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.pressureDropPa}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Коэфф. запаса мощности k</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.fanReserveK}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Тариф C_эл, у.е./(кВт·ч)</Data></Cell>
    <Cell ss:StyleID="InputNum4"><Data ss:Type="Number">${input.electricityCost}</Data></Cell>
   </Row>
   <Row ss:Index="7">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Норма амортизации a_ам</Data></Cell>
    <Cell ss:StyleID="InputNum4"><Data ss:Type="Number">${input.amortizationRate}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Норма текущего ремонта a_рем</Data></Cell>
    <Cell ss:StyleID="InputNum4"><Data ss:Type="Number">${input.repairRate}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Норматив эффективности k_н</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${input.normEfficiencyKn}</Data></Cell>
   </Row>

   <Row ss:Index="9" ss:Height="22">
    <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">6.1 Возможный экономический ущерб без газоочистки (при η_з = 0)</Data></Cell>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
   </Row>
   <Row ss:Index="10" ss:Height="26">
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Вещество</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Выброс M'_в, т/год</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Агрессивн. A_i</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Ставка налога n_i</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Привед. масса M''_в</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Ущерб У_в, у.е.</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Налог У_н,в, у.е.</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Штраф У_ш,в, у.е.</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Всего без очистки, у.е.</Data></Cell>
   </Row>
   ${section6.rows
     .map((r, idx) => {
       const rIdx = 11 + idx;
       const sheet2Row = 17 + idx;
       const mFormula =
         idx === 0
           ? "='1_Исходные_и_Выбросы'!R42C3"
           : `='2_Раздел4_Анализ_НДВ'!R${sheet2Row}C6`;
       const fCell = idx === 0 ? 'R5C2' : 'R5C4';
       return `<Row ss:Index="${rIdx}">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(r.name)}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="${mFormula}"><Data ss:Type="Number">${r.mPossibleTons}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${r.aggressivenessAi}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${r.taxRateNi}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=RC2*RC3"><Data ss:Type="Number">${r.mReducedPossibleTons}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=R4C2*R4C4*${fCell}*RC5"><Data ss:Type="Number">${r.damagePossibleU}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=RC2*RC4"><Data ss:Type="Number">${r.taxPossibleUn}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=MAX(0,RC2-'2_Раздел4_Анализ_НДВ'!R${sheet2Row}C12)*R4C6*RC4"><Data ss:Type="Number">${r.finePossibleUsh}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=SUM(RC6:RC8)"><Data ss:Type="Number">${r.totalPossibleDamage}</Data></Cell>
   </Row>`;
     })
     .join('\n   ')}
   <Row ss:Index="15">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">ИТОГО возможный ущерб без очистки ∑У_в,полн</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=SUM(R11C2:R14C2)"><Data ss:Type="Number">${section6.rows.reduce((s, x) => s + x.mPossibleTons, 0)}</Data></Cell>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=SUM(R11C5:R14C5)"><Data ss:Type="Number">${section6.rows.reduce((s, x) => s + x.mReducedPossibleTons, 0)}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=SUM(R11C6:R14C6)"><Data ss:Type="Number">${section6.sumDamagePossibleU}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=SUM(R11C7:R14C7)"><Data ss:Type="Number">${section6.sumTaxPossibleUn}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=SUM(R11C8:R14C8)"><Data ss:Type="Number">${section6.sumFinePossibleUsh}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=SUM(R11C9:R14C9)"><Data ss:Type="Number">${section6.totalPossibleDamageFull}</Data></Cell>
   </Row>

   <Row ss:Index="17" ss:Height="22">
    <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">6.2 Фактический экономический ущерб с учетом золоуловителя (при принятом η_з)</Data></Cell>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
   </Row>
   <Row ss:Index="18" ss:Height="26">
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Вещество</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Выброс M'_ф, т/год</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Агрессивн. A_i</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Ставка налога n_i</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Привед. масса M''_ф</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Ущерб У_ф, у.е.</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Налог У_н,ф, у.е.</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Штраф У_ш,ф, у.е.</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Всего с очисткой, у.е.</Data></Cell>
   </Row>
   ${section6.rows
     .map((r, idx) => {
       const rIdx = 19 + idx;
       const possibleRow = 11 + idx;
       const sheet2Row = 17 + idx;
       const fCell = idx === 0 ? 'R5C2' : 'R5C4';
       return `<Row ss:Index="${rIdx}">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(r.name)}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="='2_Раздел4_Анализ_НДВ'!R${sheet2Row}C6"><Data ss:Type="Number">${r.mActualTons}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=R${possibleRow}C3"><Data ss:Type="Number">${r.aggressivenessAi}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=R${possibleRow}C4"><Data ss:Type="Number">${r.taxRateNi}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=RC2*RC3"><Data ss:Type="Number">${r.mReducedActualTons}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=R4C2*R4C4*${fCell}*RC5"><Data ss:Type="Number">${r.damageActualU}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=RC2*RC4"><Data ss:Type="Number">${r.taxActualUn}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=MAX(0,RC2-'2_Раздел4_Анализ_НДВ'!R${sheet2Row}C12)*R4C6*RC4"><Data ss:Type="Number">${r.fineActualUsh}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=SUM(RC6:RC8)"><Data ss:Type="Number">${r.totalActualDamage}</Data></Cell>
   </Row>`;
     })
     .join('\n   ')}
   <Row ss:Index="23">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">ИТОГО фактический ущерб с очисткой ∑У_ф,полн</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=SUM(R19C2:R22C2)"><Data ss:Type="Number">${section6.rows.reduce((s, x) => s + x.mActualTons, 0)}</Data></Cell>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=SUM(R19C5:R22C5)"><Data ss:Type="Number">${section6.rows.reduce((s, x) => s + x.mReducedActualTons, 0)}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=SUM(R19C6:R22C6)"><Data ss:Type="Number">${section6.sumDamageActualU}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=SUM(R19C7:R22C7)"><Data ss:Type="Number">${section6.sumTaxActualUn}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=SUM(R19C8:R22C8)"><Data ss:Type="Number">${section6.sumFineActualUsh}</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=SUM(R19C9:R22C9)"><Data ss:Type="Number">${section6.totalActualDamageFull}</Data></Cell>
   </Row>

   <Row ss:Index="25" ss:Height="22">
    <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">РАЗДЕЛ 7. ЭКОНОМИЧЕСКИЙ ЭФФЕКТ ОТ ПРИРОДООХРАННЫХ МЕРОПРИЯТИЙ (ФОРМУЛЫ EXCEL)</Data></Cell>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
   </Row>
   <Row ss:Index="26">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Предотвращенный экологический ущерб У_пред, у.е./год</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=R15C9-R23C9"><Data ss:Type="Number">${section6.preventedDamageTotal}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=∑У_в,полн - ∑У_ф,полн [ф. 6.34]</Data></Cell>
   </Row>
   <Row ss:Index="27">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Установленная мощность на собственные нужды N_у, кВт</Data></Cell>
    <Cell ss:StyleID="FormulaNum4" ss:Formula="=('2_Раздел4_Анализ_НДВ'!R6C3*R6C2*R6C4)/1000"><Data ss:Type="Number">${section7.installedPowerNuKw}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=(L_д * P * k) / 1000</Data></Cell>
   </Row>
   <Row ss:Index="28">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Годовое потребление электроэнергии N_г, кВт·ч/год</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=R27C2*'1_Исходные_и_Выбросы'!R9C3"><Data ss:Type="Number">${section7.annualEnergyNgKwh}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=N_у * τ</Data></Cell>
   </Row>
   <Row ss:Index="29">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Затраты на электроэнергию З_э, у.е./год</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=R28C2*R6C6"><Data ss:Type="Number">${section7.energyCostZe}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=N_г * C_эл</Data></Cell>
   </Row>
   <Row ss:Index="30">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Амортизационные отчисления З_а, у.е./год</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=R7C2*R5C6"><Data ss:Type="Number">${section7.amortizationCostZa}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=a_ам * З_кап</Data></Cell>
   </Row>
   <Row ss:Index="31">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Затраты на текущий ремонт З_р, у.е./год</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=R7C4*R5C6"><Data ss:Type="Number">${section7.repairCostZr}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=a_рем * З_кап</Data></Cell>
   </Row>
   <Row ss:Index="32">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Суммарные текущие затраты З_тек = З_э + З_а + З_р, у.е./год</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=SUM(R29C2:R31C2)"><Data ss:Type="Number">${section7.totalCurrentCostsZtek}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=З_э + З_а + З_р</Data></Cell>
   </Row>
   <Row ss:Index="33">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Общий экономический эффект Э_о = У_пред - З_тек, у.е./год</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=R26C2-R32C2"><Data ss:Type="Number">${section7.overallEconomicEffectEo}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=У_пред - З_тек [ф. 6.35]</Data></Cell>
   </Row>
   <Row ss:Index="34">
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Чистая экономическая эффективность Э_х = Э_о - З_кап · k_н, у.е./год</Data></Cell>
    <Cell ss:StyleID="FormulaNum" ss:Formula="=R33C2-(R5C6*R7C6)"><Data ss:Type="Number">${section7.netEconomicEfficiencyEx}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">=Э_о - З_кап * k_н [ф. 6.36]</Data></Cell>
   </Row>
  </Table>
 </Worksheet>

 <!-- ======================================================================= -->
 <!-- ЛИСТ 5: БАЗА ДАННЫХ ТОПЛИВА (ТАБЛИЦА 6.12 ХРУСТАЛЕВА Б.М.)              -->
 <!-- ======================================================================= -->
 <Worksheet ss:Name="5_База_Топливо_Табл6_12">
  <Table ss:DefaultRowHeight="18">
   <Column ss:Width="175"/>
   <Column ss:Width="85"/>
   <Column ss:Width="220"/>
   <Column ss:Width="75"/>
   <Column ss:Width="75"/>
   <Column ss:Width="75"/>
   <Column ss:Width="85"/>
   <Column ss:Width="85"/>
   <Column ss:Width="80"/>
   <Column ss:Width="90"/>
   <Row ss:Height="24">
    <Cell ss:StyleID="Title"><Data ss:Type="String">СПРАВОЧНАЯ БАЗА ДАННЫХ: ТАБЛИЦА 6.12 — ХАРАКТЕРИСТИКИ ТОПЛИВА (Хрусталев Б.М., с. 475–477)</Data></Cell>
   </Row>
   <Row ss:Height="24">
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Бассейн / Месторождение</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Марка</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Полное наименование</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">W^p, %</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">A^p, %</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">S^p, %</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Q_н^p, МДж/кг</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">L_г^0, м³/кг</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">η'_SO2</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Кривая NO2 (рис. 6.2)</Data></Cell>
   </Row>
   ${FUEL_DATABASE.map(
     (f) => `<Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(f.basin)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(f.mark)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(f.name)}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${f.Wp}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${f.Ap}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${f.Sp}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${f.Qn}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${f.L0g}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${f.etaSO2Primary}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${f.no2CurveGroup}</Data></Cell>
   </Row>`
   ).join('\n   ')}
  </Table>
 </Worksheet>

 <!-- ======================================================================= -->
 <!-- ЛИСТ 6: БАЗА ДАННЫХ ТОПОК (ТАБЛ. 6.13–6.14), ЗОЛОУЛОВИТЕЛЕЙ И ПДК       -->
 <!-- ======================================================================= -->
 <Worksheet ss:Name="6_База_Топки_Золоуловители">
  <Table ss:DefaultRowHeight="18">
   <Column ss:Width="270"/>
   <Column ss:Width="90"/>
   <Column ss:Width="90"/>
   <Column ss:Width="90"/>
   <Column ss:Width="90"/>
   <Column ss:Width="90"/>
   <Column ss:Width="90"/>
   <Row ss:Height="24">
    <Cell ss:StyleID="Title"><Data ss:Type="String">СПРАВОЧНЫЕ БАЗЫ ДАННЫХ: ТОПКИ (ТАБЛ. 6.13–6.14), ЗОЛОУЛОВИТЕЛИ (ТАБЛ. 6.10) И ПДК (ПРИЛ. 6.3–6.4)</Data></Cell>
   </Row>
   <Row ss:Height="22">
    <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">1. Таблицы 6.13 и 6.14 — Характеристики топочных устройств и котлов</Data></Cell>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
   </Row>
   <Row ss:Height="24">
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Тип топочного устройства</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Коэфф. уноса f</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">K_CO</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Избыток воздуха α</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">q_3, %</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">q_4, %</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Коэфф. R</Data></Cell>
   </Row>
   ${FURNACE_DATABASE.map(
     (fn) => `<Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(fn.name)}</Data></Cell>
    <Cell ss:StyleID="InputNum4"><Data ss:Type="Number">${fn.f}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${fn.Kco}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${fn.alpha}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${fn.q3}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${fn.q4}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${fn.R}</Data></Cell>
   </Row>`
   ).join('\n   ')}
   <Row/>
   <Row ss:Height="22">
    <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">2. Таблица 6.10 — Золоуловители и аппараты очистки газов</Data></Cell>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
   </Row>
   <Row ss:Height="24">
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Тип золоуловителя</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Диапазон η_з</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Принятое η_з</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">η''_SO2</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Сопротивление P, Па</Data></Cell>
   </Row>
   ${ASH_COLLECTOR_DATABASE.map(
     (c) => `<Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(c.name)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(c.rangeText)}</Data></Cell>
    <Cell ss:StyleID="InputNum4"><Data ss:Type="Number">${c.defaultEtaZ}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${c.etaSO2Secondary}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${c.pressureDropPa}</Data></Cell>
   </Row>`
   ).join('\n   ')}
   <Row/>
   <Row ss:Height="22">
    <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">3. Приложения 6.3 и 6.4 — Нормативы ПДК, классы опасности и ставки налога</Data></Cell>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
   </Row>
   <Row ss:Height="24">
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Вещество</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">ПДК_мр, мг/м³</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">ПДК_сс, мг/м³</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Класс опасности</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Константа α_i</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Агрессивность A_i</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Налог n_i, у.е./т</Data></Cell>
   </Row>
   ${Object.values(DEFAULT_POLLUTANT_NORMS)
     .map(
       (n) => `<Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(n.name)}</Data></Cell>
    <Cell ss:StyleID="InputNum4"><Data ss:Type="Number">${n.pdkMr}</Data></Cell>
    <Cell ss:StyleID="InputNum4"><Data ss:Type="Number">${n.pdkSs}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${n.hazardClass}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${n.alphaKop}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${n.aggressivenessAi}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${n.taxRateNi}</Data></Cell>
   </Row>`
     )
     .join('\n   ')}
  </Table>
 </Worksheet>

 <!-- ======================================================================= -->
 <!-- ЛИСТ 7: БАЗА КЛИМАТА И РОЗ ВЕТРОВ 50 ГОРОДОВ (ОНД-86)                   -->
 <!-- ======================================================================= -->
 <Worksheet ss:Name="7_База_Климат_Городов">
  <Table ss:DefaultRowHeight="18">
   <Column ss:Width="135"/>
   <Column ss:Width="90"/>
   <Column ss:Width="175"/>
   <Column ss:Width="65"/>
   <Column ss:Width="65"/>
   <Column ss:Width="60"/>
   <Column ss:Width="52"/>
   <Column ss:Width="52"/>
   <Column ss:Width="52"/>
   <Column ss:Width="52"/>
   <Column ss:Width="52"/>
   <Column ss:Width="52"/>
   <Column ss:Width="52"/>
   <Column ss:Width="52"/>
   <Row ss:Height="24">
    <Cell ss:StyleID="Title"><Data ss:Type="String">БАЗА КЛИМАТИЧЕСКИХ ПАРАМЕТРОВ ОНД-86 И РОЗ ВЕТРОВ (РОССИЯ, БЕЛАРУСЬ, УКРАИНА, МОЛДОВА)</Data></Cell>
   </Row>
   <Row ss:Height="24">
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Город</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Страна</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Регион</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Коэфф. A</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">t_в, °C</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">η_р</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">С, %</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">СВ, %</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">В, %</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">ЮВ, %</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Ю, %</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">ЮЗ, %</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">З, %</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">СЗ, %</Data></Cell>
   </Row>
   ${CITY_CLIMATE_PRESETS.map(
     (c) => `<Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(c.city)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(c.country)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(c.region)}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${c.A}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${c.tAir}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${c.etaRelief}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${c.windRose.N}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${c.windRose.NE}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${c.windRose.E}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${c.windRose.SE}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${c.windRose.S}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${c.windRose.SW}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${c.windRose.W}</Data></Cell>
    <Cell ss:StyleID="InputNum"><Data ss:Type="Number">${c.windRose.NW}</Data></Cell>
   </Row>`
   ).join('\n   ')}
  </Table>
 </Worksheet>
</Workbook>`;

  return xml;
}

/* ============================================================================
 * ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ДЛЯ ОФОРМЛЕНИЯ ДВУХЭТАЖНЫХ УРАВНЕНИЙ В WORD (.DOC)
 * ============================================================================ */

function wFrac(num: string, den: string): string {
  return `<table style="display:inline-table; vertical-align:middle; border-collapse:collapse; margin:0 3pt; font-family:'Cambria Math','Times New Roman',serif; font-size:13.5pt; line-height:1.15;">
    <tr><td style="border-bottom:1pt solid #000000; padding:0 4pt 1pt 4pt; text-align:center; white-space:nowrap;">${num}</td></tr>
    <tr><td style="padding:1pt 4pt 0 4pt; text-align:center; white-space:nowrap;">${den}</td></tr>
  </table>`;
}

function wRad(radicand: string, index = ''): string {
  const sup = index ? `<sup style="font-size:9pt; margin-right:-2pt;">${index}</sup>` : '';
  return `<span style="white-space:nowrap; vertical-align:middle;">${sup}<span style="font-size:15pt; vertical-align:middle;">&#8730;</span><span style="border-top:1pt solid #000000; padding:1pt 3pt 0 2pt; vertical-align:middle;">${radicand}</span></span>`;
}

function wEqRow(eqHtml: string, eqNo?: string): string {
  return `<table style="width:100%; border:none; border-collapse:collapse; margin:6pt 0; font-family:'Cambria Math','Times New Roman',serif; font-size:14pt;">
    <tr>
      <td style="width:90%; text-align:center; border:none; padding:4pt 6pt; vertical-align:middle;">${eqHtml}</td>
      <td style="width:10%; text-align:right; border:none; padding:4pt 0; vertical-align:middle; font-weight:normal;">${eqNo ? `(${eqNo})` : ''}</td>
    </tr>
  </table>`;
}

/**
 * Экспорт полной пояснительной записки в документ Microsoft Word (.doc) по ГОСТ 7.32-2017
 * со всеми двухэтажными математическими уравнениями и чертежами.
 */
export function generateWordDocumentHtml(res: CourseworkCalculationResult): string {
  const { input, section3, section4, section5, section6, section7, etaComparison } = res;
  const ashRow = section4.pollutants.find((p) => p.id === 'ash')!;
  const so2Row = section4.pollutants.find((p) => p.id === 'so2')!;
  const coRow = section4.pollutants.find((p) => p.id === 'co')!;
  const no2Row = section4.pollutants.find((p) => p.id === 'no2')!;
  const sumRow = section4.pollutants.find((p) => p.id === 'summation')!;

  return `<html xmlns:o="urn:schemas-microsoft-com:office:office"
xmlns:w="urn:schemas-microsoft-com:office:word"
xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8">
<title>Пояснительная записка — ${escapeXml(input.studentName)}</title>
<!--[if gte mso 9]>
<xml>
 <w:WordDocument>
  <w:View>Print</w:View>
  <w:Zoom>100</w:Zoom>
  <w:DoNotOptimizeForBrowser/>
 </w:WordDocument>
</xml>
<![endif]-->
<style>
  @page WordSection1 {
    size: 210mm 297mm;
    margin: 20mm 10mm 20mm 30mm;
  }
  div.WordSection1 {
    page: WordSection1;
  }
  body {
    font-family: "Times New Roman", Times, serif;
    font-size: 14pt;
    line-height: 1.5;
    color: #000000;
  }
  p {
    margin: 0 0 6pt 0;
    text-align: justify;
    text-indent: 12.5mm;
  }
  p.no-indent {
    text-indent: 0;
  }
  h1 {
    font-family: "Times New Roman", Times, serif;
    font-size: 16pt;
    font-weight: bold;
    text-transform: uppercase;
    text-align: center;
    margin: 18pt 0 12pt 0;
    page-break-before: always;
  }
  h2 {
    font-family: "Times New Roman", Times, serif;
    font-size: 14pt;
    font-weight: bold;
    margin: 14pt 0 8pt 0;
    text-indent: 12.5mm;
  }
  table.gost-table {
    width: 100%;
    border-collapse: collapse;
    margin: 10pt 0 14pt 0;
    font-size: 12pt;
    line-height: 1.25;
  }
  table.gost-table th, table.gost-table td {
    border: 1pt solid #000000;
    padding: 4pt 6pt;
    vertical-align: middle;
  }
  table.gost-table th {
    font-weight: bold;
    text-align: center;
    background-color: #f3f4f6;
  }
  table.gost-table td.num {
    text-align: right;
  }
  table.gost-table td.center {
    text-align: center;
  }
  table.drawing-box {
    width: 100%;
    border-collapse: collapse;
    margin: 12pt 0;
    font-size: 11pt;
  }
  table.drawing-box td {
    border: 1.5pt solid #000000;
    padding: 8pt;
  }
  table.stamp-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 18pt;
    font-size: 10pt;
    line-height: 1.1;
  }
  table.stamp-table td {
    border: 1pt solid #000000;
    padding: 2pt 4pt;
    text-align: center;
  }
</style>
</head>
<body>
<div class="WordSection1">

  <!-- ТИТУЛЬНЫЙ ЛИСТ -->
  <p class="no-indent" style="text-align:center; font-weight:bold; font-size:12pt;">
    МИНИСТЕРСТВО ОБРАЗОВАНИЯ РЕСПУБЛИКИ БЕЛАРУСЬ<br/>
    ${escapeXml(input.universityName.toUpperCase())}<br/>
    ${escapeXml(input.facultyName)}<br/>
    ${escapeXml(input.departmentName)}
  </p>

  <div style="margin-top: 55pt; margin-bottom: 55pt; text-align:center;">
    <p class="no-indent" style="text-align:center; font-size:16pt; font-weight:bold;">ПОЯСНИТЕЛЬНАЯ ЗАПИСКА</p>
    <p class="no-indent" style="text-align:center; font-size:14pt;">к курсовой работе по дисциплине «Инженерная экология»</p>
    <p class="no-indent" style="text-align:center; font-size:15pt; font-weight:bold; margin-top:12pt;">
      на тему: «Эколого-экономическое обоснование проектируемого промышленного объекта (${escapeXml(input.cityName)})»
    </p>
    <p class="no-indent" style="text-align:center; font-size:13pt; margin-top:10pt;">${escapeXml(input.variantCode)}</p>
  </div>

  <table style="width:100%; border:none; margin-top:45pt; font-size:14pt;">
    <tr>
      <td style="width:45%;"></td>
      <td style="width:55%;">
        Исполнитель:<br/>
        студент группы ${escapeXml(input.studentGroup)}<br/>
        ___________________ ${escapeXml(input.studentName)}<br/><br/>
        Руководитель:<br/>
        ___________________ ${escapeXml(input.teacherName)}
      </td>
    </tr>
  </table>

  <p class="no-indent" style="text-align:center; margin-top:70pt; font-weight:bold;">
    ${escapeXml(input.cityAndYear)}
  </p>

  <!-- СОДЕРЖАНИЕ -->
  <h1>СОДЕРЖАНИЕ</h1>
  <p class="no-indent">Введение</p>
  <p class="no-indent">1 Задание на проектирование</p>
  <p class="no-indent">2 Климатическая характеристика района строительства (${escapeXml(input.cityName)})</p>
  <p class="no-indent">3 Расчет количества выбросов загрязняющих веществ в атмосферу при сжигании топлива</p>
  <p class="no-indent">&nbsp;&nbsp;&nbsp;&nbsp;3.1 Выброс твердых частиц (летучей золы)</p>
  <p class="no-indent">&nbsp;&nbsp;&nbsp;&nbsp;3.2 Выброс диоксида серы (SO₂)</p>
  <p class="no-indent">&nbsp;&nbsp;&nbsp;&nbsp;3.3 Выброс оксида углерода (CO)</p>
  <p class="no-indent">&nbsp;&nbsp;&nbsp;&nbsp;3.4 Выброс диоксида азота (NO₂)</p>
  <p class="no-indent">4 Анализ выбросов загрязняющих веществ в атмосферу</p>
  <p class="no-indent">&nbsp;&nbsp;&nbsp;&nbsp;4.1 Определение перечня веществ, подлежащих нормированию, и групп суммации</p>
  <p class="no-indent">&nbsp;&nbsp;&nbsp;&nbsp;4.2 Определение доминирующего загрязняющего вещества</p>
  <p class="no-indent">&nbsp;&nbsp;&nbsp;&nbsp;4.3 Определение нормативно допустимого выброса (НДВ)</p>
  <p class="no-indent">5 Анализ влияния проектируемого объекта на состояние окружающей среды</p>
  <p class="no-indent">&nbsp;&nbsp;&nbsp;&nbsp;5.1 Определение коэффициента опасности предприятия (КОП)</p>
  <p class="no-indent">&nbsp;&nbsp;&nbsp;&nbsp;5.2 Выбор и расчет санитарно-защитной зоны (СЗЗ)</p>
  <p class="no-indent">&nbsp;&nbsp;&nbsp;&nbsp;5.3 Определение концентрации доминирующего вещества в заданной точке местности</p>
  <p class="no-indent">6 Расчет экономического ущерба от загрязнения атмосферного воздуха</p>
  <p class="no-indent">7 Расчет экономического эффекта от природоохранных мероприятий</p>
  <p class="no-indent">Заключение</p>
  <p class="no-indent">Список использованных источников</p>

  <!-- ВВЕДЕНИЕ -->
  <h1>ВВЕДЕНИЕ</h1>
  <p>Интенсивное развитие теплоэнергетики и промышленности сопровождается поступлением в атмосферный воздух значительных объемов продуктов сгорания органического топлива — летучей золы, диоксида серы (SO₂), оксида углерода (CO) и оксидов азота (NOₓ). Обеспечение экологической безопасности проектируемых котельных установок требует комплексного инженерно-экологического расчета рассеивания примесей в атмосфере, обоснования размеров санитарно-защитной зоны (СЗЗ) и оценки экономической эффективности газоочистного оборудования.</p>
  <p>Целью настоящей курсовой работы является эколого-экономическое обоснование строительства и эксплуатации промышленного объекта (${escapeXml(input.facilityName)}) в районе ${escapeXml(input.cityName)}, работающего на топливе «${escapeXml(input.fuelName)}».</p>

  <!-- РАЗДЕЛ 1 -->
  <h1>1 ЗАДАНИЕ НА ПРОЕКТИРОВАНИЕ</h1>
  <p>Исходные данные для выполнения курсовой работы приняты по индивидуальному варианту задания и справочным таблицам главы VI учебного пособия под ред. проф. Б. М. Хрусталева (таблицы 6.10, 6.12, 6.13, 6.14, приложения 6.3, 6.4) и сведены в таблицу 1.1.</p>
  <p class="no-indent">Таблица 1.1 — Исходные данные на проектирование</p>
  <table class="gost-table">
    <thead>
      <tr>
        <th>Наименование показателя</th>
        <th>Условное обозначение</th>
        <th>Единица измерения</th>
        <th>Значение</th>
      </tr>
    </thead>
    <tbody>
      <tr><td>Место строительства</td><td class="center">—</td><td class="center">—</td><td class="center">${escapeXml(input.cityName)}</td></tr>
      <tr><td>Промышленный объект и тип топки</td><td class="center">—</td><td class="center">—</td><td>${escapeXml(input.furnaceName)}</td></tr>
      <tr><td>Вид и марка топлива</td><td class="center">—</td><td class="center">—</td><td>${escapeXml(input.fuelName)}</td></tr>
      <tr><td>Годовой расход топлива</td><td class="center"><i>B</i><sub>т</sub></td><td class="center">т/год</td><td class="num">${fmtNum(input.BtYearTons, 0)}</td></tr>
      <tr><td>Годовой фонд рабочего времени</td><td class="center"><i>τ</i></td><td class="center">ч/год</td><td class="num">${fmtNum(input.tauHours, 0)}</td></tr>
      <tr><td>Влажность рабочего топлива</td><td class="center"><i>W</i><sup>p</sup></td><td class="center">%</td><td class="num">${fmtNum(input.Wp, 1)}</td></tr>
      <tr><td>Зольность рабочего топлива</td><td class="center"><i>A</i><sup>p</sup></td><td class="center">%</td><td class="num">${fmtNum(input.Ap, 1)}</td></tr>
      <tr><td>Содержание серы в рабочем топливе</td><td class="center"><i>S</i><sup>p</sup></td><td class="center">%</td><td class="num">${fmtNum(input.Sp, 2)}</td></tr>
      <tr><td>Низшая теплота сгорания топлива</td><td class="center"><i>Q</i><sub>н</sub><sup>p</sup></td><td class="center">МДж/кг</td><td class="num">${fmtNum(input.Qn, 2)}</td></tr>
      <tr><td>Теоретический объем сухих дымовых газов</td><td class="center"><i>L</i><sub>г</sub><sup>0</sup></td><td class="center">м³/кг</td><td class="num">${fmtNum(input.L0g, 2)}</td></tr>
      <tr><td>Коэффициент уноса золы</td><td class="center"><i>f</i></td><td class="center">—</td><td class="num">${fmtNum(input.fAsh, 4)}</td></tr>
      <tr><td>Коэффициент избытка воздуха в топке</td><td class="center"><i>α</i></td><td class="center">—</td><td class="num">${fmtNum(input.alphaAir, 2)}</td></tr>
      <tr><td>Потери теплоты от химической неполноты сгорания</td><td class="center"><i>q</i><sub>3</sub></td><td class="center">%</td><td class="num">${fmtNum(input.q3, 2)}</td></tr>
      <tr><td>Потери теплоты от механической неполноты сгорания</td><td class="center"><i>q</i><sub>4</sub></td><td class="center">%</td><td class="num">${fmtNum(input.q4, 2)}</td></tr>
      <tr><td>Тип золоуловителя и степень очистки</td><td class="center"><i>η</i><sub>з</sub></td><td class="center">доли ед.</td><td class="num">${fmtNum(input.etaZ, 2)}</td></tr>
      <tr><td>Высота дымовой трубы</td><td class="center"><i>H</i></td><td class="center">м</td><td class="num">${fmtNum(input.H, 1)}</td></tr>
      <tr><td>Скорость выхода дымовых газов из устья трубы</td><td class="center"><i>w</i><sub>0</sub></td><td class="center">м/с</td><td class="num">${fmtNum(input.w0, 1)}</td></tr>
      <tr><td>Температура уходящих дымовых газов</td><td class="center"><i>t</i><sub>д</sub></td><td class="center">°C</td><td class="num">${fmtNum(input.tGas, 1)}</td></tr>
      <tr><td>Координаты расчетной точки местности</td><td class="center"><i>X</i> ; <i>Y</i></td><td class="center">м</td><td class="num">${fmtNum(input.pointX, 0)} ; ${fmtNum(input.pointY, 0)}</td></tr>
    </tbody>
  </table>

  <!-- РАЗДЕЛ 2 -->
  <h1>2 КЛИМАТИЧЕСКАЯ ХАРАКТЕРИСТИКА РАЙОНА СТРОИТЕЛЬСТВА (${escapeXml(input.cityName.toUpperCase())})</h1>
  <p>В соответствии с методикой ОНД-86 и климатическими справочниками для района строительства (${escapeXml(input.cityName)}) приняты следующие метеорологические параметры: коэффициент стратификации атмосферы <i>A</i> = ${fmtNum(input.A, 0)}; средняя максимальная температура наружного воздуха наиболее жаркого месяца года <i>t</i><sub>в</sub> = ${fmtNum(input.tAir, 1)} °C; коэффициент рельефа местности <i>η</i><sub>р</sub> = ${fmtNum(input.etaRelief, 2)}; фоновые концентрации <i>C</i><sub>ф,i</sub> = ${fmtNum(input.backgroundRatio, 2)} · ПДК<sub>мр,i</sub>.</p>
  <p class="no-indent">Таблица 2.1 — Повторяемость направлений ветра (роза ветров) для ${escapeXml(input.cityName)}, %</p>
  <table class="gost-table">
    <thead>
      <tr>
        ${section5.szzDirections.map((d) => `<th>${escapeXml(d.fullName)} (${escapeXml(d.label)})</th>`).join('')}
      </tr>
    </thead>
    <tbody>
      <tr>
        ${section5.szzDirections.map((d) => `<td class="center">${fmtNum(d.Pp, 1)}</td>`).join('')}
      </tr>
    </tbody>
  </table>

  <!-- РАЗДЕЛ 3 -->
  <h1>3 РАСЧЕТ КОЛИЧЕСТВА ВЫБРОСОВ ЗАГРЯЗНЯЮЩИХ ВЕЩЕСТВ В АТМОСФЕРУ ПРИ СЖИГАНИИ ТОПЛИВА</h1>

  <!-- Чертеж 3.1 в таблично-схемном формате для Word -->
  <table class="drawing-box">
    <tr>
      <td>
        <p class="no-indent" style="text-align:center; font-weight:bold; margin-bottom:6pt;">ПРИНЦИПИАЛЬНАЯ ТЕХНОЛОГИЧЕСКАЯ СХЕМА ГАЗООЧИСТКИ И ДЫМОУДАЛЕНИЯ КОТЕЛЬНОЙ</p>
        <table style="width:100%; border-collapse:collapse; text-align:center; font-size:11pt;">
          <tr>
            <td style="border:1pt solid #000; padding:6pt; background:#f8fafc;">
              <b>1. Подача топлива</b><br/>
              ${escapeXml(input.fuelMark)}<br/>
              <i>B</i><sub>т</sub> = ${fmtNum(input.BtYearTons, 0)} т/год<br/>
              <i>B</i><sub>с</sub> = ${fmtNum(section3.BsGs, 2)} г/с
            </td>
            <td style="border:none; width:28pt; font-size:16pt;">&#8594;</td>
            <td style="border:1pt solid #000; padding:6pt; background:#f8fafc;">
              <b>2. Котел (топка)</b><br/>
              <i>Q</i><sub>p</sub> = ${fmtNum(section3.QpMw, 2)} МВт<br/>
              <i>f</i> = ${fmtNum(input.fAsh, 4)}; <i>α</i> = ${fmtNum(input.alphaAir, 2)}<br/>
              <i>q</i><sub>3</sub> = ${fmtNum(input.q3, 2)}%; <i>q</i><sub>4</sub> = ${fmtNum(input.q4, 1)}%
            </td>
            <td style="border:none; width:28pt; font-size:16pt;">&#8594;</td>
            <td style="border:1pt solid #000; padding:6pt; background:#eff6ff;">
              <b>3. Золоуловитель</b><br/>
              ${escapeXml(input.ashCollectorName)}<br/>
              <i>η</i><sub>з</sub> = ${fmtNum(input.etaZ, 2)}<br/>
              Δ<i>P</i> = ${fmtNum(input.pressureDropPa, 0)} Па
            </td>
            <td style="border:none; width:28pt; font-size:16pt;">&#8594;</td>
            <td style="border:1pt solid #000; padding:6pt; background:#f8fafc;">
              <b>4. Дымовая труба</b><br/>
              <i>H</i> = ${fmtNum(input.H, 1)} м; <i>D</i> = ${fmtNum(section4.D, 2)} м<br/>
              <i>w</i><sub>0</sub> = ${fmtNum(input.w0, 1)} м/с; <i>t</i><sub>д</sub> = ${fmtNum(input.tGas, 0)} °C<br/>
              <i>L</i><sub>д</sub> = ${fmtNum(section4.LdM3s, 2)} м³/с
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
  <p class="no-indent" style="text-align:center; font-size:12pt; margin-bottom:12pt;">Рисунок 3.1 — Принципиальная расчетно-технологическая схема котельной установки, золоуловителя и дымовой трубы</p>

  <p>Переведем годовой расход топлива <i>B</i><sub>т</sub> = ${fmtNum(input.BtYearTons, 0)} т/год при годовом фонде рабочего времени <i>τ</i> = ${fmtNum(input.tauHours, 0)} ч/год в секундный расход <i>B</i><sub>с</sub> (г/с) и часовой расход <i>B</i><sub>ч</sub> (кг/ч):</p>
  ${wEqRow(
    `<i>B</i><sub>с</sub> = ${wFrac('<i>B</i><sub>т</sub> &middot; 10<sup>6</sup>', '<i>&tau;</i> &middot; 3600')} = ${wFrac(`${fmtNum(input.BtYearTons, 0)} &middot; 10<sup>6</sup>`, `${fmtNum(input.tauHours, 0)} &middot; 3600`)} = <b>${fmtNum(section3.BsGs, 2)} г/с</b> (${fmtNum(section3.BhKgh, 2)} кг/ч).`,
    '3.1'
  )}

  <h2>3.1 Выброс твердых частиц (летучей золы)</h2>
  <p>Количество выбросов твердых частиц (летучей золы) в атмосферу <i>M</i><sub>тв</sub> (г/с) и годовой выброс <i>M&apos;</i><sub>тв</sub> (т/год) определяются по уравнениям (Хрусталев Б.М., с. 474, ф. 6.12, 6.13):</p>
  ${wEqRow(
    `<i>M</i><sub>тв</sub> = <i>B</i><sub>с</sub> &middot; <i>A</i><sup>p</sup> &middot; <i>f</i> &middot; (1 &minus; <i>&eta;</i><sub>з</sub>) ; &nbsp;&nbsp;&nbsp; <i>M&prime;</i><sub>тв</sub> = <i>M</i><sub>тв</sub> &middot; <i>&tau;</i> &middot; 3600 &middot; 10<sup>&minus;6</sup>,`,
    '3.2'
  )}
  <p>где <i>A</i><sup>p</sup> = ${fmtNum(input.Ap, 1)} % — зольность рабочего топлива (Таблица 6.12, с. 475); <i>f</i> = ${fmtNum(input.fAsh, 4)} — коэффициент уноса золы (Таблицы 6.13, 6.14, с. 478); <i>η</i><sub>з</sub> = ${fmtNum(input.etaZ, 2)} — степень очистки газов в золоуловителе (${escapeXml(input.ashCollectorName)}, Таблица 6.10, с. 471).</p>
  ${wEqRow(
    `<i>M</i><sub>тв</sub> = ${fmtNum(section3.BsGs, 2)} &middot; ${fmtNum(input.Ap, 1)} &middot; ${fmtNum(input.fAsh, 4)} &middot; (1 &minus; ${fmtNum(input.etaZ, 2)}) = <b>${fmtNum(section3.mAshGs, 2)} г/с</b> (<b>${fmtNum(section3.mAshTonsYear, 2)} т/год</b>).`
  )}
  <p>При отсутствии золоуловителя (<i>η</i><sub>з</sub> = 0) выброс золы составил бы <i>M</i><sub>тв,0</sub> = ${fmtNum(section3.mAshUnpurifiedGs, 2)} г/с (${fmtNum(section3.mAshUnpurifiedTonsYear, 2)} т/год). При использовании высокоэффективного аппарата со степенью очистки <i>η</i><sub>з</sub> = 0,98 выброс золы составляет <i>M</i><sub>тв(0,98)</sub> = ${fmtNum(etaComparison.eta098.mAshGs, 2)} г/с (${fmtNum(etaComparison.eta098.mAshTonsYear, 2)} т/год).</p>

  <h2>3.2 Выброс диоксида серы (SO₂)</h2>
  <p>Массовый выброс диоксида серы <i>M</i><sub>SO2</sub> (г/с) рассчитывается по уравнению (Хрусталев Б.М., с. 478, ф. 6.15):</p>
  ${wEqRow(
    `<i>M</i><sub>SO<sub>2</sub></sub> = 0,02 &middot; <i>B</i><sub>с</sub> &middot; <i>S</i><sup>p</sup> &middot; (1 &minus; <i>&eta;&prime;</i><sub>SO<sub>2</sub></sub>) &middot; (1 &minus; <i>&eta;&prime;&prime;</i><sub>SO<sub>2</sub></sub>),`,
    '3.3'
  )}
  <p>где <i>S</i><sup>p</sup> = ${fmtNum(input.Sp, 2)} % — содержание серы в рабочем топливе (Таблица 6.12, с. 475); <i>η&apos;</i><sub>SO2</sub> = ${fmtNum(input.etaSO2Primary, 2)} — доля оксидов серы, связываемых летучей золой в топке котла; <i>η&apos;&apos;</i><sub>SO2</sub> = ${fmtNum(input.etaSO2Secondary, 2)} — доля оксидов серы, улавливаемых в золоуловителе.</p>
  ${wEqRow(
    `<i>M</i><sub>SO<sub>2</sub></sub> = 0,02 &middot; ${fmtNum(section3.BsGs, 2)} &middot; ${fmtNum(input.Sp, 2)} &middot; (1 &minus; ${fmtNum(input.etaSO2Primary, 2)}) &middot; (1 &minus; ${fmtNum(input.etaSO2Secondary, 2)}) = <b>${fmtNum(section3.mSo2Gs, 2)} г/с</b> (<b>${fmtNum(section3.mSo2TonsYear, 2)} т/год</b>).`
  )}

  <h2>3.3 Выброс оксида углерода (CO)</h2>
  <p>Массовый выброс оксида углерода <i>M</i><sub>CO</sub> (г/с) определяется по уравнениям (Хрусталев Б.М., с. 479, ф. 6.16, 6.17):</p>
  ${wEqRow(
    `<i>C</i><sub>CO</sub> = <i>q</i><sub>3</sub> &middot; <i>R</i> &middot; <i>Q</i><sub>н</sub><sup>p</sup> ; &nbsp;&nbsp;&nbsp; <i>M</i><sub>CO</sub> = 0,001 &middot; <i>B</i><sub>с</sub> &middot; <i>C</i><sub>CO</sub> &middot; (1 &minus; ${wFrac('<i>q</i><sub>4</sub>', '100')}),`,
    '3.4'
  )}
  <p>где <i>q</i><sub>3</sub> = ${fmtNum(input.q3, 2)} % и <i>q</i><sub>4</sub> = ${fmtNum(input.q4, 2)} % — потери теплоты от химической и механической неполноты сгорания топлива (Таблица 6.14, с. 479); <i>R</i> = ${fmtNum(input.Rco, 2)} — коэффициент доли потерь с оксидом углерода; <i>Q</i><sub>н</sub><sup>p</sup> = ${fmtNum(input.Qn, 2)} МДж/кг — низшая теплота сгорания топлива.</p>
  ${wEqRow(
    `<i>C</i><sub>CO</sub> = ${fmtNum(input.q3, 2)} &middot; ${fmtNum(input.Rco, 2)} &middot; ${fmtNum(input.Qn, 2)} = <b>${fmtNum(section3.cCoKgTon, 2)} кг/т</b> ; &nbsp;&nbsp; <i>M</i><sub>CO</sub> = 0,001 &middot; ${fmtNum(section3.BsGs, 2)} &middot; ${fmtNum(section3.cCoKgTon, 2)} &middot; (1 &minus; ${wFrac(fmtNum(input.q4, 2), '100')}) = <b>${fmtNum(section3.mCoGs, 2)} г/с</b> (<b>${fmtNum(section3.mCoTonsYear, 2)} т/год</b>).`
  )}

  <h2>3.4 Выброс диоксида азота (NO₂)</h2>
  <p>Определим тепловую мощность топки котла <i>Q</i><sub>p</sub> (кВт) и массовый выброс диоксида азота <i>M</i><sub>NO2</sub> (г/с) по уравнениям (Хрусталев Б.М., с. 480, ф. 6.18):</p>
  ${wEqRow(
    `<i>Q</i><sub>p</sub> = ${wFrac('<i>Q</i><sub>н</sub><sup>p</sup> &middot; 10<sup>3</sup> &middot; <i>B</i><sub>т</sub> &middot; 10<sup>3</sup>', '3600 &middot; <i>&tau;</i>')} = ${wFrac(`${fmtNum(input.Qn, 2)} &middot; 10<sup>3</sup> &middot; ${fmtNum(input.BtYearTons, 0)} &middot; 10<sup>3</sup>`, `3600 &middot; ${fmtNum(input.tauHours, 0)}`)} = <b>${fmtNum(section3.QpKw, 0)} кВт</b> (${fmtNum(section3.QpMw, 3)} МВт),`,
    '3.5'
  )}
  <p>По графику рис. 6.2 (Хрусталев Б.М., с. 480) для группы топлива №${input.no2CurveGroup} при тепловой мощности <i>Q</i><sub>p</sub> = ${fmtNum(section3.QpMw, 2)} МВт удельный выброс оксидов азота составляет <i>K</i><sub>NO2</sub> = ${fmtNum(section3.effectiveKno2, 3)} кг/ГДж. Тогда массовый выброс диоксида азота:</p>
  ${wEqRow(
    `<i>M</i><sub>NO<sub>2</sub></sub> = 0,001 &middot; <i>B</i><sub>с</sub> &middot; <i>Q</i><sub>н</sub><sup>p</sup> &middot; <i>K</i><sub>NO<sub>2</sub></sub> &middot; (1 &minus; <i>&beta;</i>) = 0,001 &middot; ${fmtNum(section3.BsGs, 2)} &middot; ${fmtNum(input.Qn, 2)} &middot; ${fmtNum(section3.effectiveKno2, 3)} &middot; (1 &minus; ${fmtNum(input.betaNo2, 2)}) = <b>${fmtNum(section3.mNo2Gs, 2)} г/с</b> (<b>${fmtNum(section3.mNo2TonsYear, 2)} т/год</b>).`,
    '3.6'
  )}

  <!-- РАЗДЕЛ 4 -->
  <h1>4 АНАЛИЗ ВЫБРОСОВ ЗАГРЯЗНЯЮЩИХ ВЕЩЕСТВ В АТМОСФЕРУ</h1>
  <h2>4.1 Определение перечня веществ, подлежащих нормированию, и групп суммации</h2>
  <p>Объемный расход уходящих дымовых газов <i>L</i><sub>д</sub> (м³/с) при температуре <i>t</i><sub>д</sub> = ${fmtNum(input.tGas, 0)} °C (<i>T</i><sub>д</sub> = ${fmtNum(section4.TgasK, 0)} К) и концентрации загрязняющих веществ <i>C</i><sub>i</sub> (г/м³) определяются по уравнениям (Хрусталев Б.М., с. 496, ф. 6.56, 6.57):</p>
  ${wEqRow(
    `<i>L</i><sub>д</sub> = <i>&alpha;</i> &middot; <i>L</i><sub>г</sub><sup>0</sup> &middot; ${wFrac('<i>T</i><sub>д</sub>', '273 + <i>t</i><sub>н.у.</sub>')} &middot; <i>B</i><sub>с</sub> &middot; 10<sup>&minus;3</sup> = ${fmtNum(input.alphaAir, 2)} &middot; ${fmtNum(input.L0g, 2)} &middot; ${wFrac(fmtNum(section4.TgasK, 0), '293')} &middot; ${fmtNum(section3.BsKgs, 5)} = <b>${fmtNum(section4.LdM3s, 2)} м³/с</b> ; &nbsp;&nbsp; <i>C</i><sub>i</sub> = ${wFrac('<i>M</i><sub>i</sub>', '<i>L</i><sub>д</sub>')}.`,
    '4.1'
  )}
  <p>Согласно приложению 6.4 диоксид азота (NO₂) и диоксид серы (SO₂) образуют группу суммации №7. Приведем концентрацию и массовый выброс группы суммации к наиболее токсичному компоненту — диоксиду азота (ПДК<sub>мр,NO2</sub> = ${fmtNum(no2Row.pdkMr, 3)} мг/м³) по уравнениям (6.58)–(6.59):</p>
  ${wEqRow(
    `<i>C</i><sub>п</sub> = <i>C</i><sub>NO<sub>2</sub></sub> + <i>C</i><sub>SO<sub>2</sub></sub> &middot; ${wFrac('ПДК<sub>NO<sub>2</sub></sub>', 'ПДК<sub>SO<sub>2</sub></sub>')} = ${fmtNum(no2Row.cExitGm3, 4)} + ${fmtNum(so2Row.cExitGm3, 4)} &middot; ${wFrac(fmtNum(no2Row.pdkMr, 3), fmtNum(so2Row.pdkMr, 2))} = <b>${fmtNum(section4.strictGroup7.cSummationGm3, 4)} г/м³</b> ;`,
    '4.2'
  )}
  ${wEqRow(
    `<i>M</i><sub>п</sub> = <i>M</i><sub>NO<sub>2</sub></sub> + <i>M</i><sub>SO<sub>2</sub></sub> &middot; ${wFrac('ПДК<sub>NO<sub>2</sub></sub>', 'ПДК<sub>SO<sub>2</sub></sub>')} = ${fmtNum(section3.mNo2Gs, 2)} + ${fmtNum(section3.mSo2Gs, 2)} &middot; ${wFrac(fmtNum(no2Row.pdkMr, 3), fmtNum(so2Row.pdkMr, 2))} = <b>${fmtNum(section4.strictGroup7.mSummationGs, 2)} г/с</b> (<b>${fmtNum(section4.strictGroup7.mSummationTonsYear, 2)} т/год</b>).`,
    '4.3'
  )}

  <h2>4.2 Определение доминирующего загрязняющего вещества</h2>
  <p>Диаметр устья дымовой трубы <i>D</i> (м), потребный расход воздуха <i>L</i><sub>п,i</sub> (м³/с), безразмерный параметр <i>R</i><sub>i</sub> и параметр воздействия <i>П</i><sub>i</sub> (м³/с) рассчитываются по уравнениям (6.60)–(6.63):</p>
  ${wEqRow(
    `<i>D</i> = ${wRad(wFrac('4 &middot; <i>L</i><sub>д</sub>', '<i>&pi;</i> &middot; <i>w</i><sub>0</sub>'))} = ${wRad(wFrac(`4 &middot; ${fmtNum(section4.LdM3s, 2)}`, `3,1416 &middot; ${fmtNum(input.w0, 1)}`))} = <b>${fmtNum(section4.D, 2)} м</b> ;`,
    '4.4'
  )}
  ${wEqRow(
    `<i>L</i><sub>п,i</sub> = ${wFrac('10<sup>3</sup> &middot; <i>M</i><sub>i</sub>', 'ПДК<sub>мр,i</sub>')} ; &nbsp;&nbsp;&nbsp; <i>R</i><sub>i</sub> = ${wFrac('<i>D</i>', '<i>H</i> + <i>D</i>')} &middot; ${wFrac('<i>C</i><sub>i</sub>', 'ПДК<sub>мр,i</sub>')} ; &nbsp;&nbsp;&nbsp; <i>П</i><sub>i</sub> = <i>L</i><sub>п,i</sub> &middot; <i>R</i><sub>i</sub>.`,
    '4.5'
  )}

  <h2>4.3 Определение нормативно допустимого выброса (НДВ)</h2>
  <p>Вспомогательные параметры рассеивания и нормативно допустимый выброс НДВ<sub>i</sub> (г/с) определяются по уравнениям ОНД-86 и формуле (6.64):</p>
  ${wEqRow(
    `&Delta;<i>t</i> = <i>t</i><sub>д</sub> &minus; <i>t</i><sub>в</sub> = ${fmtNum(section4.deltaT, 1)} &deg;C ; &nbsp;&nbsp; <i>f</i> = 10<sup>3</sup> &middot; ${wFrac('<i>w</i><sub>0</sub><sup>2</sup> &middot; <i>D</i>', '<i>H</i><sup>2</sup> &middot; &Delta;<i>t</i>')} = ${fmtNum(section4.fOnd, 3)} ; &nbsp;&nbsp; <i>v</i><sub>м</sub> = 0,65 &middot; ${wRad(wFrac('<i>L</i><sub>д</sub> &middot; &Delta;<i>t</i>', '<i>H</i>'), '3')} = ${fmtNum(section4.vM, 2)} м/с ;`,
    '4.6'
  )}
  ${wEqRow(
    `<i>m</i> = ${wFrac('1', `0,67 + 0,1${wRad('<i>f</i>')} + 0,34${wRad('<i>f</i>', '3')}`)} = ${fmtNum(section4.mCoeff, 3)} ; &nbsp;&nbsp; <i>n</i> = ${fmtNum(section4.nCoeff, 3)} ; &nbsp;&nbsp; НДВ<sub>i</sub> = ${wFrac(`(ПДК<sub>мр,i</sub> &minus; <i>C</i><sub>ф,i</sub>) &middot; <i>H</i><sup>2</sup> &middot; ${wRad('<i>L</i><sub>д</sub> &middot; &Delta;<i>t</i>', '3')}`, '<i>A</i> &middot; <i>F</i><sub>i</sub> &middot; <i>m</i> &middot; <i>n</i> &middot; <i>&eta;</i><sub>р</sub>')}.`,
    '4.7'
  )}

  <p class="no-indent">Таблица 4.1 — Анализ выбросов загрязняющих веществ и расчет НДВ</p>
  <table class="gost-table">
    <thead>
      <tr>
        <th>Вещество</th>
        <th>ПДК<sub>мр</sub>, мг/м³</th>
        <th>C<sub>ф</sub>, мг/м³</th>
        <th>M<sub>i</sub>, г/с</th>
        <th>M'<sub>i</sub>, т/год</th>
        <th>C<sub>i</sub>, г/м³</th>
        <th>L<sub>п,i</sub>, м³/с</th>
        <th>R<sub>i</sub></th>
        <th>П<sub>i</sub>, м³/с</th>
        <th>НДВ<sub>i</sub>, г/с</th>
        <th>НДВ'<sub>i</sub>, т/год</th>
      </tr>
    </thead>
    <tbody>
      ${section4.pollutants
        .map(
          (p) => `<tr>
        <td>${escapeXml(p.name)}</td>
        <td class="num">${fmtNum(p.pdkMr, 3)}</td>
        <td class="num">${fmtNum(p.cFon, 4)}</td>
        <td class="num">${fmtNum(p.mGs, 2)}</td>
        <td class="num">${fmtNum(p.mTonsYear, 2)}</td>
        <td class="num">${fmtNum(p.cExitGm3, 4)}</td>
        <td class="num">${fmtNum(p.lAirRequiredM3s, 1)}</td>
        <td class="num">${fmtNum(p.rDimensionlessG, 4)}</td>
        <td class="num"><b>${fmtNum(p.piImpactG, 2)}</b></td>
        <td class="num">${fmtNum(p.ndvGs, 2)}</td>
        <td class="num">${fmtNum(p.ndvTonsYear, 2)}</td>
      </tr>`
        )
        .join('')}
    </tbody>
  </table>
  <p>Вывод по разделу 4: максимальное значение параметра воздействия <i>П</i><sub>i</sub> = ${fmtNum(section4.dominantPollutant.piImpactG, 2)} м³/с имеет <b>${escapeXml(section4.dominantPollutant.name)}</b>, которое принимается в качестве доминирующего вещества.</p>

  <!-- РАЗДЕЛ 5 -->
  <h1>5 АНАЛИЗ ВЛИЯНИЯ ПРОЕКТИРУЕМОГО ОБЪЕКТА НА СОСТОЯНИЕ ОКРУЖАЮЩЕЙ СРЕДЫ</h1>
  <h2>5.1 Определение коэффициента опасности предприятия (КОП)</h2>
  <p>Коэффициент опасности предприятия (КОП) рассчитывается по уравнению (Хрусталев Б.М., с. 500, ф. 6.65):</p>
  ${wEqRow(
    `КОП = &sum; (${wFrac('<i>M&prime;</i><sub>i</sub>', 'ПДК<sub>сс,i</sub>')})<sup><i>&alpha;</i><sub>i</sub></sup> = <b>${fmtNum(section5.kopTotal, 2)}</b>.`,
    '5.1'
  )}
  <p class="no-indent">Таблица 5.1 — Расчет коэффициента опасности предприятия (КОП)</p>
  <table class="gost-table">
    <thead>
      <tr>
        <th>Загрязняющее вещество</th>
        <th>Годовой выброс M'<sub>i</sub>, т/год</th>
        <th>ПДК<sub>сс,i</sub>, мг/м³</th>
        <th>Класс опасности</th>
        <th>Показатель α<sub>i</sub></th>
        <th>Отношение M'<sub>i</sub> / ПДК<sub>сс,i</sub></th>
        <th>КОП<sub>i</sub></th>
      </tr>
    </thead>
    <tbody>
      ${section5.kopRows
        .map(
          (r) => `<tr>
        <td>${escapeXml(r.name)}</td>
        <td class="num">${fmtNum(r.mTonsYear, 2)}</td>
        <td class="num">${fmtNum(r.pdkSs, 3)}</td>
        <td class="center">${r.hazardClass}</td>
        <td class="num">${fmtNum(r.alphaKop, 1)}</td>
        <td class="num">${fmtNum(r.ratioMpdk, 2)}</td>
        <td class="num"><b>${fmtNum(r.kopValue, 2)}</b></td>
      </tr>`
        )
        .join('')}
      <tr>
        <td colspan="6"><b>Суммарный коэффициент опасности предприятия КОП (${section5.kopCategory} категория, l<sub>0</sub> = ${section5.szzBaseL0} м)</b></td>
        <td class="num"><b>${fmtNum(section5.kopTotal, 2)}</b></td>
      </tr>
    </tbody>
  </table>

  <h2>5.2 Выбор и расчет санитарно-защитной зоны (СЗЗ)</h2>
  <p>Корректировка размера санитарно-защитной зоны по 8 румбам розы ветров выполняется по уравнению (6.66):</p>
  ${wEqRow(
    `<i>l</i><sub>p</sub> = <i>l</i><sub>0</sub> &middot; ${wFrac('<i>P</i><sub>p</sub>', '<i>P</i><sub>0</sub>')} = ${section5.szzBaseL0} &middot; ${wFrac('<i>P</i><sub>p</sub>', '12,5')} ; &nbsp;&nbsp;&nbsp; <i>l</i><sub>прин,p</sub> = max(<i>l</i><sub>0</sub> ; <i>l</i><sub>p</sub>).`,
    '5.2'
  )}
  <p class="no-indent">Таблица 5.2 — Расчет размеров санитарно-защитной зоны по румбам для ${escapeXml(input.cityName)}</p>
  <table class="gost-table">
    <thead>
      <tr>
        <th>Показатель</th>
        ${section5.szzDirections.map((d) => `<th>${escapeXml(d.label)}</th>`).join('')}
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Повторяемость ветров P<sub>p</sub>, %</td>
        ${section5.szzDirections.map((d) => `<td class="center">${fmtNum(d.Pp, 1)}</td>`).join('')}
      </tr>
      <tr>
        <td>Расчетный размер СЗЗ l<sub>p</sub>, м</td>
        ${section5.szzDirections.map((d) => `<td class="center">${fmtNum(d.lpCalculated, 1)}</td>`).join('')}
      </tr>
      <tr>
        <td><b>Принятый размер СЗЗ max(l<sub>0</sub>, l<sub>p</sub>), м</b></td>
        ${section5.szzDirections.map((d) => `<td class="center"><b>${fmtNum(d.lpAccepted, 1)}</b></td>`).join('')}
      </tr>
    </tbody>
  </table>

  <h2>5.3 Определение концентрации доминирующего вещества в заданной точке местности</h2>
  <p>Расстояние до точки максимальной приземной концентрации <i>X</i><sub>м</sub> (м) и максимальная приземная концентрация <i>C</i><sub>м</sub> (мг/м³) доминирующего вещества (${escapeXml(section4.dominantPollutant.name)}, <i>M</i> = ${fmtNum(section4.dominantPollutant.mGs, 2)} г/с, <i>F</i> = ${fmtNum(section4.dominantPollutant.sedimentationF, 1)}) определяются по уравнениям (6.67)–(6.68):</p>
  ${wEqRow(
    `<i>X</i><sub>м</sub> = ${wFrac('5 &minus; <i>F</i>', '4')} &middot; <i>d</i> &middot; <i>H</i> = ${wFrac(`5 &minus; ${fmtNum(section4.dominantPollutant.sedimentationF, 1)}`, '4')} &middot; ${fmtNum(section5.dCoeff, 2)} &middot; ${fmtNum(input.H, 1)} = <b>${fmtNum(section5.Xm, 2)} м</b> ;`,
    '5.3'
  )}
  ${wEqRow(
    `<i>C</i><sub>м</sub> = ${wFrac('<i>A</i> &middot; <i>M</i> &middot; <i>F</i> &middot; <i>m</i> &middot; <i>n</i> &middot; <i>&eta;</i><sub>р</sub>', `<i>H</i><sup>2</sup> &middot; ${wRad('<i>L</i><sub>д</sub> &middot; &Delta;<i>t</i>', '3')}`)} = <b>${fmtNum(section5.Cm, 4)} мг/м³</b>.`,
    '5.4'
  )}
  <p>В заданной точке с координатами <i>X</i> = ${fmtNum(input.pointX, 0)} м, <i>Y</i> = ${fmtNum(input.pointY, 0)} м (при <i>X</i> / <i>X</i><sub>м</sub> = ${fmtNum(section5.xRatio, 3)}, <i>S</i><sub>1</sub> = ${fmtNum(section5.S1, 4)}, <i>t</i><sub>y</sub> = ${fmtNum(section5.ty, 4)}, <i>S</i><sub>2</sub> = ${fmtNum(section5.S2, 4)}):</p>
  ${wEqRow(
    `<i>C</i><sub>x</sub> = <i>S</i><sub>1</sub> &middot; <i>C</i><sub>м</sub> = ${fmtNum(section5.S1, 4)} &middot; ${fmtNum(section5.Cm, 4)} = <b>${fmtNum(section5.Cx, 4)} мг/м³</b> ; &nbsp;&nbsp; <i>C</i><sub>y</sub> = <i>S</i><sub>2</sub> &middot; <i>C</i><sub>x</sub> = ${fmtNum(section5.S2, 4)} &middot; ${fmtNum(section5.Cx, 4)} = <b>${fmtNum(section5.Cy, 4)} мг/м³</b> ;`,
    '5.5'
  )}
  ${wEqRow(
    `<i>C</i><sub>действ</sub> = <i>C</i><sub>y</sub> + <i>C</i><sub>ф</sub> = ${fmtNum(section5.Cy, 4)} + ${fmtNum(section5.cFonDominant, 4)} = <b>${fmtNum(section5.cEffectivePoint, 4)} мг/м³</b> &le; ПДК<sub>мр</sub> (${fmtNum(section5.pdkDominant, 3)} мг/м³).`,
    '5.6'
  )}

  <!-- РАЗДЕЛ 6 -->
  <h1>6 РАСЧЕТ ЭКОНОМИЧЕСКОГО УЩЕРБА ОТ ЗАГРЯЗНЕНИЯ АТМОСФЕРНОГО ВОЗДУХА</h1>
  <p>Приведенная масса годового выброса <i>M&apos;&apos;</i><sub>i</sub> (усл.т/год), экономический ущерб <i>У</i><sub>i</sub>, экологический налог <i>У</i><sub>н,i</sub> и штрафы <i>У</i><sub>ш,i</sub> рассчитываются по уравнениям (Хрусталев Б.М., с. 483–486, ф. 6.26–6.34):</p>
  ${wEqRow(
    `<i>M&prime;&prime;</i><sub>i</sub> = <i>M&prime;</i><sub>i</sub> &middot; <i>A</i><sub>i</sub> ; &nbsp;&nbsp; <i>У</i><sub>i</sub> = <i>&gamma;</i> &middot; <i>&delta;</i> &middot; <i>f</i><sub>i</sub> &middot; <i>M&prime;&prime;</i><sub>i</sub> ; &nbsp;&nbsp; <i>У</i><sub>н,i</sub> = <i>M&prime;</i><sub>i</sub> &middot; <i>n</i><sub>i</sub> ; &nbsp;&nbsp; <i>У</i><sub>ш,i</sub> = max(0 ; <i>M&prime;</i><sub>i</sub> &minus; НДВ&prime;<sub>i</sub>) &middot; ${input.fineMultiplier} &middot; <i>n</i><sub>i</sub>.`,
    '6.1'
  )}
  <p class="no-indent">Таблица 6.1 — Расчет возможного экономического ущерба без газоочистки (<i>η</i><sub>з</sub> = 0)</p>
  <table class="gost-table">
    <thead>
      <tr>
        <th>Вещество</th>
        <th>Выброс M'<sub>в</sub>, т/год</th>
        <th>A<sub>i</sub>, усл.т/т</th>
        <th>M''<sub>в</sub>, усл.т/год</th>
        <th>Ущерб У<sub>в</sub>, у.е.</th>
        <th>Налог У<sub>н,в</sub>, у.е.</th>
        <th>Штраф У<sub>ш,в</sub>, у.е.</th>
        <th>Всего, у.е.</th>
      </tr>
    </thead>
    <tbody>
      ${section6.rows
        .map(
          (r) => `<tr>
        <td>${escapeXml(r.name)}</td>
        <td class="num">${fmtNum(r.mPossibleTons, 2)}</td>
        <td class="num">${fmtNum(r.aggressivenessAi, 1)}</td>
        <td class="num">${fmtNum(r.mReducedPossibleTons, 2)}</td>
        <td class="num">${fmtNum(r.damagePossibleU, 2)}</td>
        <td class="num">${fmtNum(r.taxPossibleUn, 2)}</td>
        <td class="num">${fmtNum(r.finePossibleUsh, 2)}</td>
        <td class="num"><b>${fmtNum(r.totalPossibleDamage, 2)}</b></td>
      </tr>`
        )
        .join('')}
      <tr>
        <td colspan="4"><b>ИТОГО без природоохранных мероприятий ∑У<sub>в,полн</sub></b></td>
        <td class="num"><b>${fmtNum(section6.sumDamagePossibleU, 2)}</b></td>
        <td class="num"><b>${fmtNum(section6.sumTaxPossibleUn, 2)}</b></td>
        <td class="num"><b>${fmtNum(section6.sumFinePossibleUsh, 2)}</b></td>
        <td class="num"><b>${fmtNum(section6.totalPossibleDamageFull, 2)}</b></td>
      </tr>
    </tbody>
  </table>

  <p class="no-indent">Таблица 6.2 — Расчет фактического экономического ущерба при установке золоуловителя (<i>η</i><sub>з</sub> = ${fmtNum(input.etaZ, 2)})</p>
  <table class="gost-table">
    <thead>
      <tr>
        <th>Вещество</th>
        <th>Выброс M'<sub>ф</sub>, т/год</th>
        <th>A<sub>i</sub>, усл.т/т</th>
        <th>M''<sub>ф</sub>, усл.т/год</th>
        <th>Ущерб У<sub>ф</sub>, у.е.</th>
        <th>Налог У<sub>н,ф</sub>, у.е.</th>
        <th>Штраф У<sub>ш,ф</sub>, у.е.</th>
        <th>Всего, у.е.</th>
      </tr>
    </thead>
    <tbody>
      ${section6.rows
        .map(
          (r) => `<tr>
        <td>${escapeXml(r.name)}</td>
        <td class="num">${fmtNum(r.mActualTons, 2)}</td>
        <td class="num">${fmtNum(r.aggressivenessAi, 1)}</td>
        <td class="num">${fmtNum(r.mReducedActualTons, 2)}</td>
        <td class="num">${fmtNum(r.damageActualU, 2)}</td>
        <td class="num">${fmtNum(r.taxActualUn, 2)}</td>
        <td class="num">${fmtNum(r.fineActualUsh, 2)}</td>
        <td class="num"><b>${fmtNum(r.totalActualDamage, 2)}</b></td>
      </tr>`
        )
        .join('')}
      <tr>
        <td colspan="4"><b>ИТОГО с природоохранными мероприятиями ∑У<sub>ф,полн</sub></b></td>
        <td class="num"><b>${fmtNum(section6.sumDamageActualU, 2)}</b></td>
        <td class="num"><b>${fmtNum(section6.sumTaxActualUn, 2)}</b></td>
        <td class="num"><b>${fmtNum(section6.sumFineActualUsh, 2)}</b></td>
        <td class="num"><b>${fmtNum(section6.totalActualDamageFull, 2)}</b></td>
      </tr>
    </tbody>
  </table>
  <p>Предотвращенный экономический ущерб от внедрения газоочистного оборудования составляет:</p>
  ${wEqRow(
    `<i>У</i><sub>пред</sub> = &sum;<i>У</i><sub>в,полн</sub> &minus; &sum;<i>У</i><sub>ф,полн</sub> = ${fmtNum(section6.totalPossibleDamageFull, 2)} &minus; ${fmtNum(section6.totalActualDamageFull, 2)} = <b>${fmtNum(section6.preventedDamageTotal, 2)} у.е./год</b>.`,
    '6.2'
  )}

  <!-- РАЗДЕЛ 7 -->
  <h1>7 РАСЧЕТ ЭКОНОМИЧЕСКОГО ЭФФЕКТА ОТ ПРИРОДООХРАННЫХ МЕРОПРИЯТИЙ</h1>
  <p>Установленная мощность на собственные нужды аппарата очистки газов <i>N</i><sub>у</sub> (кВт), годовое потребление электроэнергии <i>N</i><sub>г</sub> и текущие эксплуатационные затраты <i>З</i><sub>тек</sub> определяются по уравнениям:</p>
  ${wEqRow(
    `<i>N</i><sub>у</sub> = ${wFrac('<i>L</i><sub>д</sub> &middot; <i>P</i> &middot; <i>k</i>', '1000')} = ${wFrac(`${fmtNum(section4.LdM3s, 2)} &middot; ${fmtNum(input.pressureDropPa, 0)} &middot; ${fmtNum(input.fanReserveK, 2)}`, '1000')} = <b>${fmtNum(section7.installedPowerNuKw, 3)} кВт</b> ;`,
    '7.1'
  )}
  ${wEqRow(
    `<i>З</i><sub>тек</sub> = <i>З</i><sub>э</sub> + <i>З</i><sub>а</sub> + <i>З</i><sub>р</sub> = ${fmtNum(section7.energyCostZe, 2)} + ${fmtNum(section7.amortizationCostZa, 2)} + ${fmtNum(section7.repairCostZr, 2)} = <b>${fmtNum(section7.totalCurrentCostsZtek, 2)} у.е./год</b>.`,
    '7.2'
  )}
  <p>Общий экономический эффект <i>Э</i><sub>о</sub> и чистая экономическая эффективность природоохранных мероприятий <i>Э</i><sub>х</sub> (Хрусталев Б.М., с. 487, ф. 6.35, 6.36):</p>
  ${wEqRow(
    `<i>Э</i><sub>о</sub> = <i>У</i><sub>пред</sub> &minus; <i>З</i><sub>тек</sub> = ${fmtNum(section6.preventedDamageTotal, 2)} &minus; ${fmtNum(section7.totalCurrentCostsZtek, 2)} = <b>${fmtNum(section7.overallEconomicEffectEo, 2)} у.е./год</b> ;`,
    '7.3'
  )}
  ${wEqRow(
    `<i>Э</i><sub>х</sub> = <i>Э</i><sub>о</sub> &minus; <i>З</i><sub>кап</sub> &middot; <i>k</i><sub>н</sub> = ${fmtNum(section7.overallEconomicEffectEo, 2)} &minus; ${fmtNum(section7.capitalCostZkap, 2)} &middot; ${fmtNum(input.normEfficiencyKn, 2)} = <b>${fmtNum(section7.netEconomicEfficiencyEx, 2)} у.е./год</b>.`,
    '7.4'
  )}

  <!-- ЗАКЛЮЧЕНИЕ -->
  <h1>ЗАКЛЮЧЕНИЕ</h1>
  <p>В результате выполнения курсовой работы произведено эколого-экономическое обоснование проектируемой котельной в ${escapeXml(input.cityName)}, работающей на топливе «${escapeXml(input.fuelName)}» (годовой расход <i>B</i><sub>т</sub> = ${fmtNum(input.BtYearTons, 0)} т/год, фонд времени <i>τ</i> = ${fmtNum(input.tauHours, 0)} ч/год, секундный расход <i>B</i><sub>с</sub> = ${fmtNum(section3.BsGs, 2)} г/с).</p>
  <p>Установлено, что массовые выбросы загрязняющих веществ в атмосферу составляют: твердых частиц (золы) <i>M</i><sub>тв</sub> = ${fmtNum(section3.mAshGs, 2)} г/с (при <i>η</i><sub>з</sub> = ${fmtNum(input.etaZ, 2)}), диоксида серы <i>M</i><sub>SO2</sub> = ${fmtNum(section3.mSo2Gs, 2)} г/с, оксида углерода <i>M</i><sub>CO</sub> = ${fmtNum(section3.mCoGs, 2)} г/с, диоксида азота <i>M</i><sub>NO2</sub> = ${fmtNum(section3.mNo2Gs, 2)} г/с. Коэффициент опасности предприятия составил КОП = ${fmtNum(section5.kopTotal, 2)} (${section5.kopCategory} категория опасности, базовая СЗЗ <i>l</i><sub>0</sub> = ${section5.szzBaseL0} м). В расчетной точке (<i>X</i> = ${fmtNum(input.pointX, 0)} м, <i>Y</i> = ${fmtNum(input.pointY, 0)} м) приземная концентрация доминирующего вещества с учетом фона составляет <i>C</i><sub>действ</sub> = ${fmtNum(section5.cEffectivePoint, 4)} мг/м³ при ПДК<sub>мр</sub> = ${fmtNum(section5.pdkDominant, 3)} мг/м³. Чистая экономическая эффективность применения золоуловителя составляет <i>Э</i><sub>х</sub> = ${fmtNum(section7.netEconomicEfficiencyEx, 2)} у.е./год, что подтверждает экологическую и экономическую целесообразность проекта.</p>

  <!-- СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ -->
  <h1>СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ</h1>
  <p class="no-indent">1. Теплоснабжение и вентиляция. Курсовое и дипломное проектирование / Под ред. проф. Б. М. Хрусталева. — М.: Изд-во АСВ, 2005. — 576 с. (Глава VI. Эколого-экономическое обоснование проектируемого промышленного объекта. — С. 454–535).</p>
  <p class="no-indent">2. ОНД-86. Методика расчета концентраций в атмосферном воздухе вредных веществ, содержащихся в выбросах предприятий. — Л.: Гидрометеоиздат, 1987. — 93 с.</p>
  <p class="no-indent">3. ГОСТ 7.32-2017. Система стандартов по информации, библиотечному и издательскому делу. Отчет о научно-исследовательской работе. Структура и правила оформления. — Минск: Госстандарт, 2017.</p>
  <p class="no-indent">4. СНиП 23-01-99*. Строительная климатология. — М.: Госстрой России, 2003.</p>

  <!-- ШТАМП ГОСТ -->
  <table class="stamp-table">
    <tr>
      <td style="width:8%;">Изм.</td>
      <td style="width:8%;">Лист</td>
      <td style="width:18%;">№ докум.</td>
      <td style="width:12%;">Подп.</td>
      <td style="width:10%;">Дата</td>
      <td rowspan="2" style="width:32%; font-weight:bold; font-size:11pt;">${escapeXml(input.variantCode)}</td>
      <td style="width:6%;">Лит.</td>
      <td style="width:6%;">Лист</td>
    </tr>
    <tr>
      <td>Разраб.</td>
      <td colspan="2">${escapeXml(input.studentName)}</td>
      <td></td>
      <td></td>
      <td>У</td>
      <td>1</td>
    </tr>
    <tr>
      <td>Пров.</td>
      <td colspan="2">${escapeXml(input.teacherName)}</td>
      <td></td>
      <td></td>
      <td colspan="3">БНТУ, гр. ${escapeXml(input.studentGroup)}</td>
    </tr>
  </table>

</div>
</body>
</html>`;
}

/**
 * Скачивание сгенерированного файла в браузере
 */
export function triggerFileDownload(content: string, filename: string, mimeType: string): void {
  const bom = '\uFEFF';
  const blob = new Blob([bom + content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
