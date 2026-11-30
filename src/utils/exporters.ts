import { CourseworkCalculationResult, fmtNum } from './calculations';

export const EXCEL_EXPORT_PASSWORD = 'V123654';
export const WORD_EXPORT_PASSWORD = '1111304';

export type ExportFormatType = 'excel' | 'word';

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
 * Экспорт полного расчета курсовой работы в многолистовую книгу Microsoft Excel (SpreadsheetML .xls с формулами)
 */
export function generateExcelWorkbookXml(res: CourseworkCalculationResult): string {
  const { input, section3, section4, section5, section6, section7, etaComparison } = res;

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
   <Font ss:FontName="Times New Roman" ss:Size="14" ss:Bold="1"/>
   <Alignment ss:Vertical="Center"/>
  </Style>
  <Style ss:ID="SectionHeader">
   <Font ss:FontName="Times New Roman" ss:Size="12" ss:Bold="1" ss:Color="#1E3A8A"/>
   <Interior ss:Color="#EFF6FF" ss:Pattern="Solid"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/>
   </Borders>
  </Style>
  <Style ss:ID="TableHeader">
   <Font ss:FontName="Times New Roman" ss:Size="11" ss:Bold="1"/>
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
  <Style ss:ID="CellNum">
   <Font ss:FontName="Times New Roman" ss:Size="11"/>
   <Alignment ss:Horizontal="Right" ss:Vertical="Center"/>
   <NumberFormat ss:Format="0.00"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/>
   </Borders>
  </Style>
  <Style ss:ID="CellNum4">
   <Font ss:FontName="Times New Roman" ss:Size="11"/>
   <Alignment ss:Horizontal="Right" ss:Vertical="Center"/>
   <NumberFormat ss:Format="0.0000"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/>
   </Borders>
  </Style>
  <Style ss:ID="CellBoldNum">
   <Font ss:FontName="Times New Roman" ss:Size="11" ss:Bold="1"/>
   <Alignment ss:Horizontal="Right" ss:Vertical="Center"/>
   <NumberFormat ss:Format="0.00"/>
   <Interior ss:Color="#F8FAFC" ss:Pattern="Solid"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/>
   </Borders>
  </Style>
 </Styles>

 <!-- ЛИСТ 1: ИСХОДНЫЕ ДАННЫЕ И РАЗДЕЛ 3 -->
 <Worksheet ss:Name="1_Исходные_и_Выбросы">
  <Table ss:DefaultRowHeight="18">
   <Column ss:Width="260"/>
   <Column ss:Width="90"/>
   <Column ss:Width="110"/>
   <Column ss:Width="80"/>
   <Column ss:Width="280"/>
   <Row ss:Height="24">
    <Cell ss:StyleID="Title"><Data ss:Type="String">Эколого-экономическое обоснование проектируемого промышленного объекта (${escapeXml(input.cityName)})</Data></Cell>
   </Row>
   <Row>
    <Cell><Data ss:Type="String">Студент: ${escapeXml(input.studentName)} (гр. ${escapeXml(input.studentGroup)}) | Руководитель: ${escapeXml(input.teacherName)}</Data></Cell>
   </Row>
   <Row/>
   <Row ss:Height="22">
    <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">1. ИСХОДНЫЕ ДАННЫЕ НА ПРОЕКТИРОВАНИЕ</Data></Cell>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
   </Row>
   <Row ss:Height="22">
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Наименование параметра</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Обозначение</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Значение</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Ед. изм.</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Примечание / Источник</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Место строительства объекта</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Город</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(input.cityName)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">—</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">По заданию</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Топливо и угольный бассейн</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Марка</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(input.fuelName)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">—</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Табл. 6.12 (Хрусталев Б.М.)</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Тип топочного устройства</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Топка</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(input.furnaceName)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">—</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Табл. 6.13, 6.14</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Годовой расход топлива</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">B_т</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${input.BtYearTons}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">т/год</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">По заданию</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Годовой фонд рабочего времени</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">τ</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${input.tauHours}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">ч/год</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">По заданию</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Влажность рабочего топлива</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">W^p</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${input.Wp}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">%</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Табл. 6.12</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Зольность рабочего топлива</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">A^p</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${input.Ap}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">%</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Табл. 6.12</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Содержание серы в рабочем топливе</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">S^p</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${input.Sp}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">%</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Табл. 6.12</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Низшая теплота сгорания топлива</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Q_н^p</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${input.Qn}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">МДж/кг</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Табл. 6.12</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Теоретический объем сухих дымовых газов</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">L_г^0</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${input.L0g}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">м³/кг</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Табл. 6.12</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Коэффициент уноса золы</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">f</Data></Cell>
    <Cell ss:StyleID="CellNum4"><Data ss:Type="Number">${input.fAsh}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">—</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Табл. 6.13</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Коэффициент избытка воздуха</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">α</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${input.alphaAir}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">—</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Табл. 6.14</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Потери от химической неполноты сгорания</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">q_3</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${input.q3}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">%</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Табл. 6.14</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Потери от механической неполноты сгорания</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">q_4</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${input.q4}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">%</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Табл. 6.14</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Степень очистки золоуловителя</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">η_з</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${input.etaZ}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">доли ед.</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(input.ashCollectorName)}</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Высота дымовой трубы</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">H</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${input.H}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">м</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">По заданию</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Скорость выхода дымовых газов</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">w_0</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${input.w0}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">м/с</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">По заданию</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Температура уходящих газов</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">t_д</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${input.tGas}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">°C</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">По заданию</Data></Cell>
   </Row>
   <Row/>
   <Row ss:Height="22">
    <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">РАЗДЕЛ 3. РАСЧЕТ КОЛИЧЕСТВА ВЫБРОСОВ ЗВ В АТМОСФЕРУ</Data></Cell>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Секундный расход топлива</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">B_с</Data></Cell>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${section3.BsGs.toFixed(4)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">г/с</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">B_с = (B_т * 10^6) / (τ * 3600) = ${fmtNum(section3.BhKgh, 2)} кг/ч</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">3.1 Выброс твердых частиц (золы) с очисткой</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">M_тв</Data></Cell>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${section3.mAshGs.toFixed(4)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">г/с</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Валовой выброс M'_тв = ${fmtNum(section3.mAshTonsYear, 2)} т/год (при η_з = ${fmtNum(input.etaZ, 2)})</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Выброс золы без очистки (при η_з = 0)</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">M_тв,0</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${section3.mAshUnpurifiedGs.toFixed(4)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">г/с</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Валовой выброс без очистки = ${fmtNum(section3.mAshUnpurifiedTonsYear, 2)} т/год</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Выброс золы при η_з = 0,98 (для сравнения)</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">M_тв(0,98)</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${etaComparison.eta098.mAshGs.toFixed(4)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">г/с</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Валовой выброс при η_з=0,98 = ${fmtNum(etaComparison.eta098.mAshTonsYear, 2)} т/год</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">3.2 Выброс диоксида серы (SO₂)</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">M_SO2</Data></Cell>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${section3.mSo2Gs.toFixed(4)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">г/с</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Валовой выброс M'_SO2 = ${fmtNum(section3.mSo2TonsYear, 2)} т/год</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">3.3 Выход оксида углерода на единицу топлива</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">C_CO</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${section3.cCoKgTon.toFixed(4)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">кг/т</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">C_CO = q_3 * R * Q_н^p</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Выброс оксида углерода (CO)</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">M_CO</Data></Cell>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${section3.mCoGs.toFixed(4)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">г/с</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Валовой выброс M'_CO = ${fmtNum(section3.mCoTonsYear, 2)} т/год</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">3.4 Тепловая мощность топки котла</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Q_p</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${section3.QpKw.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">кВт</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${fmtNum(section3.QpMw, 3)} МВт; K_NO2 = ${fmtNum(section3.effectiveKno2, 3)} кг/ГДж (рис. 6.2)</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Выброс диоксида азота (NO₂)</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">M_NO2</Data></Cell>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${section3.mNo2Gs.toFixed(4)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">г/с</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Валовой выброс M'_NO2 = ${fmtNum(section3.mNo2TonsYear, 2)} т/год</Data></Cell>
   </Row>
  </Table>
 </Worksheet>

 <!-- ЛИСТ 2: РАЗДЕЛ 4 — АНАЛИЗ ВЫБРОСОВ И НДВ -->
 <Worksheet ss:Name="2_Раздел4_Анализ_НДВ">
  <Table ss:DefaultRowHeight="18">
   <Column ss:Width="220"/>
   <Column ss:Width="80"/>
   <Column ss:Width="85"/>
   <Column ss:Width="85"/>
   <Column ss:Width="90"/>
   <Column ss:Width="95"/>
   <Column ss:Width="95"/>
   <Column ss:Width="95"/>
   <Column ss:Width="90"/>
   <Column ss:Width="90"/>
   <Row ss:Height="24">
    <Cell ss:StyleID="Title"><Data ss:Type="String">РАЗДЕЛ 4. АНАЛИЗ ВЫБРОСОВ ЗАГРЯЗНЯЮЩИХ ВЕЩЕСТВ И РАСЧЕТ НДВ</Data></Cell>
   </Row>
   <Row>
    <Cell><Data ss:Type="String">Объемный расход дымовых газов L_д = ${fmtNum(section4.LdM3s, 2)} м³/с | Диаметр устья трубы D = ${fmtNum(section4.D, 2)} м | Δt = ${fmtNum(section4.deltaT, 1)} °C | f = ${fmtNum(section4.fOnd, 3)} | v_м = ${fmtNum(section4.vM, 2)} м/с | m = ${fmtNum(section4.mCoeff, 3)} | n = ${fmtNum(section4.nCoeff, 3)}</Data></Cell>
   </Row>
   <Row/>
   <Row ss:Height="28">
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Загрязняющее вещество</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">ПДК_мр, мг/м³</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Выброс M_i, г/с</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Выброс M'_i, т/год</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Конц. C_i, г/м³</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Расход воздуха L_п, м³/с</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Параметр R_i (мг/м³)</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Параметр П_i = L_п·R_i</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">НДВ_i, г/с</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">НДВ'_i, т/год</Data></Cell>
   </Row>
   ${section4.pollutants
     .map(
       (p) => `<Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(p.name)}</Data></Cell>
    <Cell ss:StyleID="CellNum4"><Data ss:Type="Number">${p.pdkMr}</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${p.mGs.toFixed(4)}</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${p.mTonsYear.toFixed(4)}</Data></Cell>
    <Cell ss:StyleID="CellNum4"><Data ss:Type="Number">${p.cExitGm3.toFixed(4)}</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${p.lAirRequiredM3s.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${p.rDimensionlessMg.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${p.piImpactMg.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${p.ndvGs.toFixed(4)}</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${p.ndvTonsYear.toFixed(4)}</Data></Cell>
   </Row>`
     )
     .join('\n   ')}
   <Row/>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Доминирующее загрязняющее вещество (по макс. П_i):</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(section4.dominantPollutant.name)}</Data></Cell>
   </Row>
  </Table>
 </Worksheet>

 <!-- ЛИСТ 3: РАЗДЕЛ 5 — КОП, СЗЗ И РАССЕИВАНИЕ ОНД-86 -->
 <Worksheet ss:Name="3_Раздел5_КОП_СЗЗ_ОНД86">
  <Table ss:DefaultRowHeight="18">
   <Column ss:Width="230"/>
   <Column ss:Width="100"/>
   <Column ss:Width="100"/>
   <Column ss:Width="100"/>
   <Column ss:Width="100"/>
   <Column ss:Width="120"/>
   <Row ss:Height="24">
    <Cell ss:StyleID="Title"><Data ss:Type="String">РАЗДЕЛ 5. КОЭФФИЦИЕНТ ОПАСНОСТИ ПРЕДПРИЯТИЯ (КОП), СЗЗ И КОНЦЕНТРАЦИЯ В ТОЧКЕ (X, Y)</Data></Cell>
   </Row>
   <Row/>
   <Row ss:Height="22">
    <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">5.1 Расчет коэффициента опасности предприятия (КОП)</Data></Cell>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
   </Row>
   <Row ss:Height="24">
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Вещество</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Выброс M'_i, т/год</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">ПДК_сс, мг/м³</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Класс опасности</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Коэфф. α_i</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">КОП_i = (M'_i / ПДК_сс)^α_i</Data></Cell>
   </Row>
   ${section5.kopRows
     .map(
       (r) => `<Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(r.name)}</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${r.mTonsYear.toFixed(3)}</Data></Cell>
    <Cell ss:StyleID="CellNum4"><Data ss:Type="Number">${r.pdkSs}</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${r.hazardClass}</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${r.alphaKop}</Data></Cell>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${r.kopValue.toFixed(2)}</Data></Cell>
   </Row>`
     )
     .join('\n   ')}
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Суммарный КОП предприятия (Категория ${section5.kopCategory}, нормативная СЗЗ l_0 = ${section5.szzBaseL0} м)</Data></Cell>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${section5.kopTotal.toFixed(2)}</Data></Cell>
   </Row>
   <Row/>
   <Row ss:Height="22">
    <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">5.2 Расчет санитарно-защитной зоны (СЗЗ) по 8 румбам розы ветров (P_0 = 12,5%)</Data></Cell>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
   </Row>
   <Row ss:Height="24">
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Румб (направление ветра)</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Повторяемость P_p, %</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Расчетная l_p, м</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Принятая СЗЗ, м</Data></Cell>
   </Row>
   ${section5.szzDirections
     .map(
       (d) => `<Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(d.fullName)}</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${d.Pp}</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${d.lpCalculated.toFixed(1)}</Data></Cell>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${d.lpAccepted.toFixed(1)}</Data></Cell>
   </Row>`
     )
     .join('\n   ')}
   <Row/>
   <Row ss:Height="22">
    <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">5.3 Приземная концентрация доминирующего вещества в точке (X = ${input.pointX} м, Y = ${input.pointY} м)</Data></Cell>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Опасная скорость ветра u_м, м/с</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${section5.uM.toFixed(3)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Коэффициент d = ${fmtNum(section5.dCoeff, 3)}</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Расстояние до максимума X_м, м</Data></Cell>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${section5.Xm.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Отношение X / X_м = ${fmtNum(section5.xRatio, 3)}</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Максимальная концентрация C_м, мг/м³</Data></Cell>
    <Cell ss:StyleID="CellNum4"><Data ss:Type="Number">${section5.Cm.toFixed(4)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Коэффициент S_1 = ${fmtNum(section5.S1, 4)}</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Осевая концентрация C_x (на расстоянии X), мг/м³</Data></Cell>
    <Cell ss:StyleID="CellNum4"><Data ss:Type="Number">${section5.Cx.toFixed(4)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">t_y = ${fmtNum(section5.ty, 4)}; S_2 = ${fmtNum(section5.S2, 4)}</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Концентрация в точке (X, Y) C_y = S_2 · C_x, мг/м³</Data></Cell>
    <Cell ss:StyleID="CellNum4"><Data ss:Type="Number">${section5.Cy.toFixed(4)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Фоновая концентрация C_ф = ${fmtNum(section5.cFonDominant, 4)} мг/м³</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Действующая концентрация C_действ = C_y + C_ф, мг/м³</Data></Cell>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${section5.cEffectivePoint.toFixed(4)}</Data></Cell>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">ПДК_мр = ${fmtNum(section5.pdkDominant, 3)} мг/м³ (${section5.isPointCompliant ? 'ПДК НЕ ПРЕВЫШЕНА' : 'ПРЕВЫШЕНИЕ ПДК'})</Data></Cell>
   </Row>
  </Table>
 </Worksheet>

 <!-- ЛИСТ 4: РАЗДЕЛЫ 6 И 7 — ЭКОНОМИЧЕСКИЙ УЩЕРБ И ЭФФЕКТИВНОСТЬ -->
 <Worksheet ss:Name="4_Разделы6_7_Экономика">
  <Table ss:DefaultRowHeight="18">
   <Column ss:Width="210"/>
   <Column ss:Width="85"/>
   <Column ss:Width="85"/>
   <Column ss:Width="95"/>
   <Column ss:Width="95"/>
   <Column ss:Width="95"/>
   <Column ss:Width="95"/>
   <Column ss:Width="105"/>
   <Row ss:Height="24">
    <Cell ss:StyleID="Title"><Data ss:Type="String">РАЗДЕЛЫ 6 И 7. РАСЧЕТ ЭКОНОМИЧЕСКОГО УЩЕРБА И ЭФФЕКТИВНОСТИ ГАЗООЧИСТКИ</Data></Cell>
   </Row>
   <Row/>
   <Row ss:Height="22">
    <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">6.1 Возможный экономический ущерб без природоохранных мероприятий (η_з = 0)</Data></Cell>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
   </Row>
   <Row ss:Height="28">
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Вещество</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Выброс M'_в, т/год</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Коэфф. A_i, усл.т/т</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Привед. масса M''_в, усл.т/год</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Ущерб У_в, у.е.</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Налог У_н,в, у.е.</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Штраф У_ш,в, у.е.</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Итого без очистки, у.е.</Data></Cell>
   </Row>
   ${section6.rows
     .map(
       (r) => `<Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(r.name)}</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${r.mPossibleTons.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${r.aggressivenessAi}</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${r.mReducedPossibleTons.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${r.damagePossibleU.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${r.taxPossibleUn.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${r.finePossibleUsh.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${r.totalPossibleDamage.toFixed(2)}</Data></Cell>
   </Row>`
     )
     .join('\n   ')}
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">ИТОГО возможный ущерб без очистки ∑У_в,полн</Data></Cell>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${section6.sumDamagePossibleU.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${section6.sumTaxPossibleUn.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${section6.sumFinePossibleUsh.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${section6.totalPossibleDamageFull.toFixed(2)}</Data></Cell>
   </Row>
   <Row/>
   <Row ss:Height="22">
    <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">6.2 Фактический экономический ущерб с учетом газоочистки (η_з = ${fmtNum(input.etaZ, 2)})</Data></Cell>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
   </Row>
   <Row ss:Height="28">
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Вещество</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Выброс M'_ф, т/год</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Коэфф. A_i, усл.т/т</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Привед. масса M''_ф, усл.т/год</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Ущерб У_ф, у.е.</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Налог У_н,ф, у.е.</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Штраф У_ш,ф, у.е.</Data></Cell>
    <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Итого с очисткой, у.е.</Data></Cell>
   </Row>
   ${section6.rows
     .map(
       (r) => `<Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(r.name)}</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${r.mActualTons.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${r.aggressivenessAi}</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${r.mReducedActualTons.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${r.damageActualU.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${r.taxActualUn.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${r.fineActualUsh.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${r.totalActualDamage.toFixed(2)}</Data></Cell>
   </Row>`
     )
     .join('\n   ')}
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">ИТОГО фактический ущерб с очисткой ∑У_ф,полн</Data></Cell>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellText"/>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${section6.sumDamageActualU.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${section6.sumTaxActualUn.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${section6.sumFineActualUsh.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${section6.totalActualDamageFull.toFixed(2)}</Data></Cell>
   </Row>
   <Row/>
   <Row ss:Height="22">
    <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">РАЗДЕЛ 7. ЭКОНОМИЧЕСКИЙ ЭФФЕКТ ОТ ПРИРОДООХРАННЫХ МЕРОПРИЯТИЙ</Data></Cell>
    <Cell ss:StyleID="SectionHeader"/>
    <Cell ss:StyleID="SectionHeader"/>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Предотвращенный экологический ущерб У_пред, у.е./год</Data></Cell>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${section6.preventedDamageTotal.toFixed(2)}</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Установленная мощность на собственные нужды N_у, кВт</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${section7.installedPowerNuKw.toFixed(3)}</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Годовое потребление электроэнергии N_г, кВт·ч/год</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${section7.annualEnergyNgKwh.toFixed(2)}</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Затраты на электроэнергию З_э, у.е./год</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${section7.energyCostZe.toFixed(2)}</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Капитальные затраты З_кап, у.е.</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${section7.capitalCostZkap.toFixed(2)}</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Амортизационные отчисления З_а, у.е./год</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${section7.amortizationCostZa.toFixed(2)}</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Затраты на текущий ремонт З_р, у.е./год</Data></Cell>
    <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${section7.repairCostZr.toFixed(2)}</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Суммарные текущие затраты З_тек = З_э + З_а + З_р, у.е./год</Data></Cell>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${section7.totalCurrentCostsZtek.toFixed(2)}</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Общий экономический эффект Э_о = У_пред - З_тек, у.е./год</Data></Cell>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${section7.overallEconomicEffectEo.toFixed(2)}</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="CellText"><Data ss:Type="String">Чистая экономическая эффективность Э_х = Э_о - З_кап · k_н, у.е./год</Data></Cell>
    <Cell ss:StyleID="CellBoldNum"><Data ss:Type="Number">${section7.netEconomicEfficiencyEx.toFixed(2)}</Data></Cell>
   </Row>
  </Table>
 </Worksheet>
</Workbook>`;

  return xml;
}

/**
 * Экспорт полной пояснительной записки в документ Microsoft Word (.doc) по ГОСТ 7.32-2017 / стандарту БНТУ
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
  p.formula {
    text-indent: 0;
    text-align: center;
    margin: 8pt 0;
    font-weight: normal;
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
  h1.no-break {
    page-break-before: avoid;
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
  <p class="no-indent">&nbsp;&nbsp;&nbsp;&nbsp;6.1 Расчет возможного экономического ущерба без природоохранных мероприятий</p>
  <p class="no-indent">&nbsp;&nbsp;&nbsp;&nbsp;6.2 Расчет фактического экономического ущерба с учетом природоохранных мероприятий</p>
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
      <tr><td>Место строительства</td><td>—</td><td>—</td><td class="center">${escapeXml(input.cityName)}</td></tr>
      <tr><td>Промышленный объект и тип топки</td><td>—</td><td>—</td><td>${escapeXml(input.furnaceName)}</td></tr>
      <tr><td>Вид и марка топлива</td><td>—</td><td>—</td><td>${escapeXml(input.fuelName)}</td></tr>
      <tr><td>Годовой расход топлива</td><td>B<sub>т</sub></td><td class="center">т/год</td><td class="num">${fmtNum(input.BtYearTons, 0)}</td></tr>
      <tr><td>Годовой фонд рабочего времени</td><td>τ</td><td class="center">ч/год</td><td class="num">${fmtNum(input.tauHours, 0)}</td></tr>
      <tr><td>Влажность рабочего топлива</td><td>W<sup>p</sup></td><td class="center">%</td><td class="num">${fmtNum(input.Wp, 1)}</td></tr>
      <tr><td>Зольность рабочего топлива</td><td>A<sup>p</sup></td><td class="center">%</td><td class="num">${fmtNum(input.Ap, 1)}</td></tr>
      <tr><td>Содержание серы в рабочем топливе</td><td>S<sup>p</sup></td><td class="center">%</td><td class="num">${fmtNum(input.Sp, 2)}</td></tr>
      <tr><td>Низшая теплота сгорания топлива</td><td>Q<sub>н</sub><sup>p</sup></td><td class="center">МДж/кг</td><td class="num">${fmtNum(input.Qn, 2)}</td></tr>
      <tr><td>Теоретический объем сухих дымовых газов</td><td>L<sub>г</sub><sup>0</sup></td><td class="center">м³/кг</td><td class="num">${fmtNum(input.L0g, 2)}</td></tr>
      <tr><td>Коэффициент уноса золы</td><td>f</td><td class="center">—</td><td class="num">${fmtNum(input.fAsh, 4)}</td></tr>
      <tr><td>Коэффициент избытка воздуха в топке</td><td>α</td><td class="center">—</td><td class="num">${fmtNum(input.alphaAir, 2)}</td></tr>
      <tr><td>Потери теплоты от химической неполноты сгорания</td><td>q<sub>3</sub></td><td class="center">%</td><td class="num">${fmtNum(input.q3, 2)}</td></tr>
      <tr><td>Потери теплоты от механической неполноты сгорания</td><td>q<sub>4</sub></td><td class="center">%</td><td class="num">${fmtNum(input.q4, 2)}</td></tr>
      <tr><td>Тип золоуловителя и степень очистки</td><td>η<sub>з</sub></td><td class="center">доли ед.</td><td class="num">${fmtNum(input.etaZ, 2)}</td></tr>
      <tr><td>Высота дымовой трубы</td><td>H</td><td class="center">м</td><td class="num">${fmtNum(input.H, 1)}</td></tr>
      <tr><td>Скорость выхода дымовых газов из устья трубы</td><td>w<sub>0</sub></td><td class="center">м/с</td><td class="num">${fmtNum(input.w0, 1)}</td></tr>
      <tr><td>Температура уходящих дымовых газов</td><td>t<sub>д</sub></td><td class="center">°C</td><td class="num">${fmtNum(input.tGas, 1)}</td></tr>
      <tr><td>Координаты расчетной точки местности</td><td>X ; Y</td><td class="center">м</td><td class="num">${fmtNum(input.pointX, 0)} ; ${fmtNum(input.pointY, 0)}</td></tr>
    </tbody>
  </table>

  <!-- РАЗДЕЛ 2 -->
  <h1>2 КЛИМАТИЧЕСКАЯ ХАРАКТЕРИСТИКА РАЙОНА СТРОИТЕЛЬСТВА (${escapeXml(input.cityName.toUpperCase())})</h1>
  <p>В соответствии с методикой ОНД-86 и климатическими справочниками для района строительства (${escapeXml(input.cityName)}) приняты следующие метеорологические параметры:</p>
  <p>— коэффициент, зависящий от температурной стратификации атмосферы: A = ${fmtNum(input.A, 0)};</p>
  <p>— средняя максимальная температура наружного воздуха наиболее жаркого месяца года: t<sub>в</sub> = ${fmtNum(input.tAir, 1)} °C;</p>
  <p>— безразмерный коэффициент, учитывающий влияние рельефа местности: η<sub>р</sub> = ${fmtNum(input.etaRelief, 2)};</p>
  <p>— фоновые концентрации загрязняющих веществ приняты равными C<sub>ф,i</sub> = ${fmtNum(input.backgroundRatio, 2)} · ПДК<sub>мр,i</sub>.</p>
  <p class="no-indent">Таблица 2.1 — Повторяемость направлений ветра (роза ветров) для ${escapeXml(input.cityName)}, %</p>
  <table class="gost-table">
    <thead>
      <tr>
        ${section5.szzDirections.map((d) => `<th>${escapeXml(d.fullName)}</th>`).join('')}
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
  <p>Переведем годовой расход топлива B<sub>т</sub> = ${fmtNum(input.BtYearTons, 0)} т/год при годовом фонде рабочего времени τ = ${fmtNum(input.tauHours, 0)} ч/год в секундный расход B<sub>с</sub> (г/с) и часовой расход B<sub>ч</sub> (кг/ч):</p>
  <p class="formula">B<sub>с</sub> = (B<sub>т</sub> · 10<sup>6</sup>) / (τ · 3600) = (${fmtNum(input.BtYearTons, 0)} · 10<sup>6</sup>) / (${fmtNum(input.tauHours, 0)} · 3600) = ${fmtNum(section3.BsGs, 2)} г/с (${fmtNum(section3.BhKgh, 2)} кг/ч). (3.1)</p>

  <h2>3.1 Выброс твердых частиц (летучей золы)</h2>
  <p>Количество выбросов твердых частиц (летучей золы) в атмосферу M<sub>тв</sub> (г/с) определяется по формуле:</p>
  <p class="formula">M<sub>тв</sub> = B<sub>с</sub> · A<sup>p</sup> · f · (1 − η<sub>з</sub>), (3.2)</p>
  <p>где A<sup>p</sup> = ${fmtNum(input.Ap, 1)} % — зольность рабочего топлива; f = ${fmtNum(input.fAsh, 4)} — коэффициент уноса золы; η<sub>з</sub> = ${fmtNum(input.etaZ, 2)} — степень очистки газов в золоуловителе (${escapeXml(input.ashCollectorName)}).</p>
  <p class="formula">M<sub>тв</sub> = ${fmtNum(section3.BsGs, 2)} · ${fmtNum(input.Ap, 1)} · ${fmtNum(input.fAsh, 4)} · (1 − ${fmtNum(input.etaZ, 2)}) = ${fmtNum(section3.mAshGs, 2)} г/с (${fmtNum(section3.mAshTonsYear, 2)} т/год).</p>
  <p>При отсутствии золоуловителя (η<sub>з</sub> = 0) выброс золы составил бы M<sub>тв,0</sub> = ${fmtNum(section3.mAshUnpurifiedGs, 2)} г/с (${fmtNum(section3.mAshUnpurifiedTonsYear, 2)} т/год). При использовании высокоэффективного циклона со степенью очистки η<sub>з</sub> = 0,98 выброс золы составляет M<sub>тв(0,98)</sub> = ${fmtNum(etaComparison.eta098.mAshGs, 2)} г/с (${fmtNum(etaComparison.eta098.mAshTonsYear, 2)} т/год).</p>

  <h2>3.2 Выброс диоксида серы (SO₂)</h2>
  <p>Массовый выброс диоксида серы M<sub>SO2</sub> (г/с) рассчитывается по формуле:</p>
  <p class="formula">M<sub>SO2</sub> = 0,02 · B<sub>с</sub> · S<sup>p</sup> · (1 − η'<sub>SO2</sub>) · (1 − η''<sub>SO2</sub>), (3.3)</p>
  <p>где S<sup>p</sup> = ${fmtNum(input.Sp, 2)} % — содержание серы в рабочем топливе; η'<sub>SO2</sub> = ${fmtNum(input.etaSO2Primary, 2)} — доля оксидов серы, связываемых летучей золой в топке котла; η''<sub>SO2</sub> = ${fmtNum(input.etaSO2Secondary, 2)} — доля оксидов серы, улавливаемых в золоуловителе.</p>
  <p class="formula">M<sub>SO2</sub> = 0,02 · ${fmtNum(section3.BsGs, 2)} · ${fmtNum(input.Sp, 2)} · (1 − ${fmtNum(input.etaSO2Primary, 2)}) · (1 − ${fmtNum(input.etaSO2Secondary, 2)}) = ${fmtNum(section3.mSo2Gs, 2)} г/с (${fmtNum(section3.mSo2TonsYear, 2)} т/год).</p>

  <h2>3.3 Выброс оксида углерода (CO)</h2>
  <p>Массовый выброс оксида углерода M<sub>CO</sub> (г/с) определяется по формуле:</p>
  <p class="formula">M<sub>CO</sub> = 0,001 · B<sub>с</sub> · C<sub>CO</sub> · (1 − q<sub>4</sub> / 100), (3.4)</p>
  <p>где C<sub>CO</sub> — выход оксида углерода при сжигании топлива, кг/т (или г/кг), определяемый по формуле:</p>
  <p class="formula">C<sub>CO</sub> = q<sub>3</sub> · R · Q<sub>н</sub><sup>p</sup> = ${fmtNum(input.q3, 2)} · ${fmtNum(input.Rco, 2)} · ${fmtNum(input.Qn, 2)} = ${fmtNum(section3.cCoKgTon, 2)} кг/т. (3.5)</p>
  <p>Подставляя численные значения в формулу (3.4), получаем:</p>
  <p class="formula">M<sub>CO</sub> = 0,001 · ${fmtNum(section3.BsGs, 2)} · ${fmtNum(section3.cCoKgTon, 2)} · (1 − ${fmtNum(input.q4, 2)} / 100) = ${fmtNum(section3.mCoGs, 2)} г/с (${fmtNum(section3.mCoTonsYear, 2)} т/год).</p>

  <h2>3.4 Выброс диоксида азота (NO₂)</h2>
  <p>Определим тепловую мощность топки котла Q<sub>p</sub> (кВт):</p>
  <p class="formula">Q<sub>p</sub> = (Q<sub>н</sub><sup>p</sup> · 10<sup>3</sup> · B<sub>т</sub> · 10<sup>3</sup>) / (3600 · τ) = (${fmtNum(input.Qn, 2)} · 10<sup>3</sup> · ${fmtNum(input.BtYearTons, 0)} · 10<sup>3</sup>) / (3600 · ${fmtNum(input.tauHours, 0)}) = ${fmtNum(section3.QpKw, 0)} кВт (${fmtNum(section3.QpMw, 3)} МВт). (3.6)</p>
  <p>По графику рис. 6.2 для группы топлива №${input.no2CurveGroup} при тепловой мощности Q<sub>p</sub> = ${fmtNum(section3.QpMw, 2)} МВт удельный выброс оксидов азота составляет K<sub>NO2</sub> = ${fmtNum(section3.effectiveKno2, 3)} кг/ГДж. Тогда массовый выброс диоксида азота M<sub>NO2</sub> (г/с):</p>
  <p class="formula">M<sub>NO2</sub> = 0,001 · B<sub>с</sub> · Q<sub>н</sub><sup>p</sup> · K<sub>NO2</sub> · (1 − β) = 0,001 · ${fmtNum(section3.BsGs, 2)} · ${fmtNum(input.Qn, 2)} · ${fmtNum(section3.effectiveKno2, 3)} · (1 − ${fmtNum(input.betaNo2, 2)}) = ${fmtNum(section3.mNo2Gs, 2)} г/с (${fmtNum(section3.mNo2TonsYear, 2)} т/год). (3.7)</p>

  <!-- РАЗДЕЛ 4 -->
  <h1>4 АНАЛИЗ ВЫБРОСОВ ЗАГРЯЗНЯЮЩИХ ВЕЩЕСТВ В АТМОСФЕРУ</h1>
  <h2>4.1 Определение перечня веществ, подлежащих нормированию, и групп суммации</h2>
  <p>Определим объемный расход дымовых газов L<sub>д</sub> (м³/с), выбрасываемых из устья дымовой трубы при температуре t<sub>д</sub> = ${fmtNum(input.tGas, 0)} °C (T<sub>д</sub> = ${fmtNum(section4.TgasK, 0)} К):</p>
  <p class="formula">L<sub>д</sub> = α · L<sub>г</sub><sup>0</sup> · (T<sub>д</sub> / (273 + t<sub>н.у.</sub>)) · B<sub>с</sub> · 10<sup>−3</sup> = ${fmtNum(input.alphaAir, 2)} · ${fmtNum(input.L0g, 2)} · (${fmtNum(section4.TgasK, 0)} / 293) · ${fmtNum(section3.BsKgs, 4)} = ${fmtNum(section4.LdM3s, 2)} м³/с. (4.1)</p>
  <p>Концентрации загрязняющих веществ в уходящих дымовых газах C<sub>i</sub> = M<sub>i</sub> / L<sub>д</sub> составляют:</p>
  <p>— для твердых частиц (золы): C<sub>тв</sub> = ${fmtNum(section3.mAshGs, 2)} / ${fmtNum(section4.LdM3s, 2)} = ${fmtNum(ashRow.cExitGm3, 4)} г/м³ (${fmtNum(ashRow.cExitMgm3, 1)} мг/м³);</p>
  <p>— для диоксида серы (SO₂): C<sub>SO2</sub> = ${fmtNum(section3.mSo2Gs, 2)} / ${fmtNum(section4.LdM3s, 2)} = ${fmtNum(so2Row.cExitGm3, 4)} г/м³ (${fmtNum(so2Row.cExitMgm3, 1)} мг/м³);</p>
  <p>— для оксида углерода (CO): C<sub>CO</sub> = ${fmtNum(section3.mCoGs, 2)} / ${fmtNum(section4.LdM3s, 2)} = ${fmtNum(coRow.cExitGm3, 4)} г/м³ (${fmtNum(coRow.cExitMgm3, 1)} мг/м³);</p>
  <p>— для диоксида азота (NO₂): C<sub>NO2</sub> = ${fmtNum(section3.mNo2Gs, 2)} / ${fmtNum(section4.LdM3s, 2)} = ${fmtNum(no2Row.cExitGm3, 4)} г/м³ (${fmtNum(no2Row.cExitMgm3, 1)} мг/м³).</p>
  <p>Согласно приложению 6.4 (перечень групп веществ, обладающих эффектом суммации вредного действия), диоксид азота (NO₂) и диоксид серы (SO₂) образуют группу суммации №7. Приведем концентрацию и валовой выброс группы суммации к наиболее токсичному компоненту — диоксиду азота (ПДК<sub>мр,NO2</sub> = ${fmtNum(no2Row.pdkMr, 3)} мг/м³):</p>
  <p class="formula">C<sub>п(NO2+SO2)</sub> = C<sub>NO2</sub> + C<sub>SO2</sub> · (ПДК<sub>NO2</sub> / ПДК<sub>SO2</sub>) = ${fmtNum(section4.strictGroup7.cSummationGm3, 4)} г/м³ (${fmtNum(section4.strictGroup7.cSummationMgm3, 2)} мг/м³); (4.2)</p>
  <p class="formula">M<sub>п(NO2+SO2)</sub> = M<sub>NO2</sub> + M<sub>SO2</sub> · (ПДК<sub>NO2</sub> / ПДК<sub>SO2</sub>) = ${fmtNum(section4.strictGroup7.mSummationGs, 2)} г/с (${fmtNum(section4.strictGroup7.mSummationTonsYear, 2)} т/год). (4.3)</p>
  <p>Справочно при учете расширенной группы суммации (NO₂ + SO₂ + CO): C<sub>п</sub> = ${fmtNum(section4.extendedGroupWithCo.cSummationGm3, 4)} г/м³, M<sub>п</sub> = ${fmtNum(section4.extendedGroupWithCo.mSummationGs, 2)} г/с.</p>

  <h2>4.2 Определение доминирующего загрязняющего вещества</h2>
  <p>Диаметр устья дымовой трубы D (м) при скорости выхода газов w<sub>0</sub> = ${fmtNum(input.w0, 1)} м/с:</p>
  <p class="formula">D = √((4 · L<sub>д</sub>) / (π · w<sub>0</sub>)) = √((4 · ${fmtNum(section4.LdM3s, 2)}) / (3,1416 · ${fmtNum(input.w0, 1)})) = ${fmtNum(section4.D, 2)} м. (4.4)</p>
  <p>Для каждого вещества определим потребный расход воздуха L<sub>п,i</sub> = (10<sup>3</sup> · M<sub>i</sub>) / ПДК<sub>мр,i</sub> (м³/с), безразмерный параметр R<sub>i</sub> = (D / (H + D)) · (C<sub>i</sub> / ПДК<sub>мр,i</sub>) и параметр воздействия П<sub>i</sub> = L<sub>п,i</sub> · R<sub>i</sub>. Результаты сведены в таблицу 4.1.</p>

  <h2>4.3 Определение нормативно допустимого выброса (НДВ)</h2>
  <p>Вспомогательные параметры рассеивания по методике ОНД-86:</p>
  <p class="formula">Δt = t<sub>д</sub> − t<sub>в</sub> = ${fmtNum(input.tGas, 1)} − ${fmtNum(input.tAir, 1)} = ${fmtNum(section4.deltaT, 1)} °C; &nbsp;&nbsp; f = 1000 · (w<sub>0</sub><sup>2</sup> · D) / (H<sup>2</sup> · Δt) = ${fmtNum(section4.fOnd, 3)}; &nbsp;&nbsp; v<sub>м</sub> = 0,65 · ∛((L<sub>д</sub> · Δt) / H) = ${fmtNum(section4.vM, 2)} м/с.</p>
  <p class="formula">m = 1 / (0,67 + 0,1√f + 0,34∛f) = ${fmtNum(section4.mCoeff, 3)}; &nbsp;&nbsp; n = ${fmtNum(section4.nCoeff, 3)}; &nbsp;&nbsp; F<sub>зола</sub> = ${fmtNum(section4.sedimentationFAsh, 1)}; &nbsp;&nbsp; F<sub>газы</sub> = 1,0.</p>
  <p>Нормативно допустимый выброс НДВ<sub>i</sub> (г/с) определяется по формуле (6.64):</p>
  <p class="formula">НДВ<sub>i</sub> = ((ПДК<sub>мр,i</sub> − C<sub>ф,i</sub>) · H<sup>2</sup> · ∛(L<sub>д</sub> · Δt)) / (A · F<sub>i</sub> · m · n · η<sub>р</sub>). (4.5)</p>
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
        <th>R<sub>i</sub> (мг/м³)</th>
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
        <td class="num">${fmtNum(p.rDimensionlessMg, 2)}</td>
        <td class="num"><b>${fmtNum(p.piImpactMg, 1)}</b></td>
        <td class="num">${fmtNum(p.ndvGs, 2)}</td>
        <td class="num">${fmtNum(p.ndvTonsYear, 2)}</td>
      </tr>`
        )
        .join('')}
    </tbody>
  </table>
  <p>Вывод по разделу 4: максимальное значение параметра П<sub>i</sub> = ${fmtNum(section4.dominantPollutant.piImpactMg, 1)} м³/с имеет <b>${escapeXml(section4.dominantPollutant.name)}</b> (среди индивидуальных веществ — ${escapeXml(section4.dominantSinglePollutant.name)}, П<sub>i</sub> = ${fmtNum(section4.dominantSinglePollutant.piImpactMg, 1)} м³/с), которое принимается в качестве доминирующего для расчета рассеивания в разделе 5.</p>

  <!-- РАЗДЕЛ 5 -->
  <h1>5 АНАЛИЗ ВЛИЯНИЯ ПРОЕКТИРУЕМОГО ОБЪЕКТА НА СОСТОЯНИЕ ОКРУЖАЮЩЕЙ СРЕДЫ</h1>
  <h2>5.1 Определение коэффициента опасности предприятия (КОП)</h2>
  <p>Категория опасности предприятия определяется по коэффициенту опасности предприятия (КОП):</p>
  <p class="formula">КОП = ∑ (M'<sub>i</sub> / ПДК<sub>сс,i</sub>)<sup>α<sub>i</sub></sup>, (5.1)</p>
  <p>где M'<sub>i</sub> — годовой выброс i-го вещества, т/год; ПДК<sub>сс,i</sub> — среднесуточная ПДК, мг/м³; α<sub>i</sub> — безразмерная константа, зависящая от класса опасности вещества (2 кл. — 1,3; 3 кл. — 1,0; 4 кл. — 0,9).</p>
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
        <td colspan="6"><b>Суммарный коэффициент опасности предприятия КОП</b></td>
        <td class="num"><b>${fmtNum(section5.kopTotal, 2)}</b></td>
      </tr>
    </tbody>
  </table>
  <p>Так как КОП = ${fmtNum(section5.kopTotal, 2)}, проектируемый объект относится к <b>${section5.kopCategory} категории опасности</b>. Нормативный размер санитарно-защитной зоны составляет l<sub>0</sub> = ${section5.szzBaseL0} м.</p>

  <h2>5.2 Выбор и расчет санитарно-защитной зоны (СЗЗ)</h2>
  <p>Корректировка размера санитарно-защитной зоны по 8 румбам розы ветров выполняется по формуле:</p>
  <p class="formula">l<sub>p</sub> = l<sub>0</sub> · (P<sub>p</sub> / P<sub>0</sub>), (5.2)</p>
  <p>где l<sub>0</sub> = ${section5.szzBaseL0} м — нормативный размер СЗЗ; P<sub>p</sub> — повторяемость ветров данного румба, %; P<sub>0</sub> = 100 / 8 = 12,5 % — среднеарифметическая повторяемость ветров одного румба.</p>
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
  <p>Рассчитаем приземную концентрацию доминирующего вещества (${escapeXml(section4.dominantPollutant.name)}, M = ${fmtNum(section4.dominantPollutant.mGs, 2)} г/с, F = ${fmtNum(section4.dominantPollutant.sedimentationF, 1)}, ПДК<sub>мр</sub> = ${fmtNum(section5.pdkDominant, 3)} мг/м³) в заданной точке с координатами X = ${fmtNum(input.pointX, 0)} м, Y = ${fmtNum(input.pointY, 0)} м:</p>
  <p>1) Опасная скорость ветра u<sub>м</sub> = ${fmtNum(section5.uM, 2)} м/с; безразмерный коэффициент d = ${fmtNum(section5.dCoeff, 2)}.</p>
  <p>2) Расстояние от источника до точки максимальной приземной концентрации X<sub>м</sub>:</p>
  <p class="formula">X<sub>м</sub> = ((5 − F) / 4) · d · H = ((5 − ${fmtNum(section4.dominantPollutant.sedimentationF, 1)}) / 4) · ${fmtNum(section5.dCoeff, 2)} · ${fmtNum(input.H, 1)} = ${fmtNum(section5.Xm, 2)} м. (5.3)</p>
  <p>3) Максимальная приземная концентрация C<sub>м</sub> на расстоянии X<sub>м</sub>:</p>
  <p class="formula">C<sub>м</sub> = (A · M · F · m · n · η<sub>р</sub>) / (H<sup>2</sup> · ∛(L<sub>д</sub> · Δt)) = ${fmtNum(section5.Cm, 4)} мг/м³. (5.4)</p>
  <p>4) При отношении X / X<sub>м</sub> = ${fmtNum(input.pointX, 0)} / ${fmtNum(section5.Xm, 2)} = ${fmtNum(section5.xRatio, 3)} безразмерный коэффициент S<sub>1</sub> = ${fmtNum(section5.S1, 4)}. Концентрация по оси факела на расстоянии X = ${fmtNum(input.pointX, 0)} м:</p>
  <p class="formula">C<sub>x</sub> = S<sub>1</sub> · C<sub>м</sub> = ${fmtNum(section5.S1, 4)} · ${fmtNum(section5.Cm, 4)} = ${fmtNum(section5.Cx, 4)} мг/м³. (5.5)</p>
  <p>5) На расстоянии Y = ${fmtNum(input.pointY, 0)} м перпендикулярно оси факела вспомогательный параметр t<sub>y</sub> = ${fmtNum(section5.ty, 4)}, коэффициент S<sub>2</sub> = ${fmtNum(section5.S2, 4)}. Концентрация в точке (X, Y):</p>
  <p class="formula">C<sub>y</sub> = S<sub>2</sub> · C<sub>x</sub> = ${fmtNum(section5.S2, 4)} · ${fmtNum(section5.Cx, 4)} = ${fmtNum(section5.Cy, 4)} мг/м³. (5.6)</p>
  <p>6) Действующая концентрация с учетом фонового загрязнения C<sub>ф</sub> = ${fmtNum(section5.cFonDominant, 4)} мг/м³:</p>
  <p class="formula">C<sub>действ</sub> = C<sub>y</sub> + C<sub>ф</sub> = ${fmtNum(section5.Cy, 4)} + ${fmtNum(section5.cFonDominant, 4)} = ${fmtNum(section5.cEffectivePoint, 4)} мг/м³ ≤ ПДК<sub>мр</sub> (${fmtNum(section5.pdkDominant, 3)} мг/м³). (5.7)</p>

  <!-- РАЗДЕЛ 6 -->
  <h1>6 РАСЧЕТ ЭКОНОМИЧЕСКОГО УЩЕРБА ОТ ЗАГРЯЗНЕНИЯ АТМОСФЕРНОГО ВОЗДУХА</h1>
  <h2>6.1 Расчет возможного экономического ущерба без природоохранных мероприятий (η<sub>з</sub> = 0)</h2>
  <p>Экономическая оценка ущерба, наносимого годовыми выбросами примесей в атмосферу У<sub>i</sub> (у.е./год), определяется по формуле:</p>
  <p class="formula">У<sub>i</sub> = γ · δ · f<sub>i</sub> · M''<sub>i</sub>, &nbsp;&nbsp; где M''<sub>i</sub> = M'<sub>i</sub> · A<sub>i</sub>, (6.1)</p>
  <p>где γ = ${fmtNum(input.econGamma, 2)} у.е./усл.т; δ = ${fmtNum(input.econDelta, 2)}; f<sub>зола</sub> = ${fmtNum(input.econFAsh, 2)}, f<sub>газы</sub> = ${fmtNum(input.econFGas, 2)}; A<sub>i</sub> — показатель относительной агрессивности вещества, усл.т/т. Дополнительно учитываются экологический налог У<sub>н,i</sub> = M'<sub>i</sub> · n<sub>i</sub> и штрафы за превышение НДВ У<sub>ш,i</sub> = max(0; M'<sub>i</sub> − НДВ'<sub>i</sub>) · ${input.fineMultiplier} · n<sub>i</sub>.</p>
  <p class="no-indent">Таблица 6.1 — Расчет возможного экономического ущерба без газоочистки (η<sub>з</sub> = 0)</p>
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

  <h2>6.2 Расчет фактического экономического ущерба с учетом природоохранных мероприятий (η<sub>з</sub> = ${fmtNum(input.etaZ, 2)})</h2>
  <p class="no-indent">Таблица 6.2 — Расчет фактического экономического ущерба при установке золоуловителя (η<sub>з</sub> = ${fmtNum(input.etaZ, 2)})</p>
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
  <p class="formula">У<sub>пред</sub> = ∑У<sub>в,полн</sub> − ∑У<sub>ф,полн</sub> = ${fmtNum(section6.totalPossibleDamageFull, 2)} − ${fmtNum(section6.totalActualDamageFull, 2)} = ${fmtNum(section6.preventedDamageTotal, 2)} у.е./год. (6.2)</p>

  <!-- РАЗДЕЛ 7 -->
  <h1>7 РАСЧЕТ ЭКОНОМИЧЕСКОГО ЭФФЕКТА ОТ ПРИРОДООХРАННЫХ МЕРОПРИЯТИЙ</h1>
  <p>1) Установленная мощность на собственные нужды аппарата очистки газов N<sub>у</sub> (кВт) при потере давления P = ${fmtNum(input.pressureDropPa, 0)} Па и коэффициенте запаса k = ${fmtNum(input.fanReserveK, 2)}:</p>
  <p class="formula">N<sub>у</sub> = (L<sub>д</sub> · P · k) / 1000 = (${fmtNum(section4.LdM3s, 2)} · ${fmtNum(input.pressureDropPa, 0)} · ${fmtNum(input.fanReserveK, 2)}) / 1000 = ${fmtNum(section7.installedPowerNuKw, 3)} кВт. (7.1)</p>
  <p>2) Годовое потребление электроэнергии газоочистной установкой N<sub>г</sub> и затраты на электроэнергию З<sub>э</sub>:</p>
  <p class="formula">N<sub>г</sub> = N<sub>у</sub> · τ = ${fmtNum(section7.installedPowerNuKw, 3)} · ${fmtNum(input.tauHours, 0)} = ${fmtNum(section7.annualEnergyNgKwh, 2)} кВт·ч/год; &nbsp;&nbsp; З<sub>э</sub> = N<sub>г</sub> · C<sub>эл</sub> = ${fmtNum(section7.energyCostZe, 2)} у.е./год. (7.2)</p>
  <p>3) При капитальных затратах на золоуловитель З<sub>кап</sub> = ${fmtNum(section7.capitalCostZkap, 2)} у.е. амортизационные отчисления составляют З<sub>а</sub> = ${fmtNum(input.amortizationRate, 3)} · З<sub>кап</sub> = ${fmtNum(section7.amortizationCostZa, 2)} у.е./год, затраты на текущий ремонт З<sub>р</sub> = ${fmtNum(input.repairRate, 4)} · З<sub>кап</sub> = ${fmtNum(section7.repairCostZr, 2)} у.е./год.</p>
  <p>4) Суммарные текущие затраты на эксплуатацию газоочистки:</p>
  <p class="formula">З<sub>тек</sub> = З<sub>э</sub> + З<sub>а</sub> + З<sub>р</sub> = ${fmtNum(section7.energyCostZe, 2)} + ${fmtNum(section7.amortizationCostZa, 2)} + ${fmtNum(section7.repairCostZr, 2)} = ${fmtNum(section7.totalCurrentCostsZtek, 2)} у.е./год. (7.3)</p>
  <p>5) Общий экономический эффект Э<sub>о</sub> и чистая экономическая эффективность природоохранных мероприятий Э<sub>х</sub> (при k<sub>н</sub> = ${fmtNum(input.normEfficiencyKn, 2)}):</p>
  <p class="formula">Э<sub>о</sub> = У<sub>пред</sub> − З<sub>тек</sub> = ${fmtNum(section6.preventedDamageTotal, 2)} − ${fmtNum(section7.totalCurrentCostsZtek, 2)} = ${fmtNum(section7.overallEconomicEffectEo, 2)} у.е./год; (7.4)</p>
  <p class="formula">Э<sub>х</sub> = Э<sub>о</sub> − З<sub>кап</sub> · k<sub>н</sub> = ${fmtNum(section7.overallEconomicEffectEo, 2)} − ${fmtNum(section7.capitalCostZkap, 2)} · ${fmtNum(input.normEfficiencyKn, 2)} = ${fmtNum(section7.netEconomicEfficiencyEx, 2)} у.е./год. (7.5)</p>

  <!-- ЗАКЛЮЧЕНИЕ -->
  <h1>ЗАКЛЮЧЕНИЕ</h1>
  <p>В результате выполнения курсовой работы произведено эколого-экономическое обоснование проектируемой котельной в ${escapeXml(input.cityName)}, работающей на топливе «${escapeXml(input.fuelName)}» (годовой расход B<sub>т</sub> = ${fmtNum(input.BtYearTons, 0)} т/год, фонд времени τ = ${fmtNum(input.tauHours, 0)} ч/год, секундный расход B<sub>с</sub> = ${fmtNum(section3.BsGs, 2)} г/с).</p>
  <p>Установлено, что массовые выбросы загрязняющих веществ в атмосферу составляют: твердых частиц (золы) M<sub>тв</sub> = ${fmtNum(section3.mAshGs, 2)} г/с (при η<sub>з</sub> = ${fmtNum(input.etaZ, 2)}), диоксида серы M<sub>SO2</sub> = ${fmtNum(section3.mSo2Gs, 2)} г/с, оксида углерода M<sub>CO</sub> = ${fmtNum(section3.mCoGs, 2)} г/с, диоксида азота M<sub>NO2</sub> = ${fmtNum(section3.mNo2Gs, 2)} г/с. Коэффициент опасности предприятия составил КОП = ${fmtNum(section5.kopTotal, 2)} (${section5.kopCategory} категория опасности, базовая СЗЗ l<sub>0</sub> = ${section5.szzBaseL0} м). В расчетной точке (X = ${fmtNum(input.pointX, 0)} м, Y = ${fmtNum(input.pointY, 0)} м) приземная концентрация доминирующего вещества с учетом фона составляет C<sub>действ</sub> = ${fmtNum(section5.cEffectivePoint, 4)} мг/м³ при ПДК<sub>мр</sub> = ${fmtNum(section5.pdkDominant, 3)} мг/м³. Чистая экономическая эффективность применения золоуловителя составляет Э<sub>х</sub> = ${fmtNum(section7.netEconomicEfficiencyEx, 2)} у.е./год (Э<sub>х</sub> > 0), что подтверждает экологическую и экономическую целесообразность проекта.</p>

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
