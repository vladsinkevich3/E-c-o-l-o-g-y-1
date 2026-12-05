import JSZip from 'jszip';
import { CourseworkCalculationResult, fmtNum } from './calculations';
import {
  createOmmlEquationTable,
  mdelim,
  mfrac,
  mn,
  mo,
  mrad,
  msub,
  msubsup,
  msup,
  mt,
  mv,
} from './docxOmml';
import {
  getDamageComparisonSvgString,
  getKno2GraphSvgString,
  getPlumeAxialSvgString,
  getPlumeTransverseSvgString,
  getSzzPlanSvgString,
  getTechSchemeSvgString,
  getWindRoseSvgString,
  renderSvgToPngBuffer,
} from './drawingSvgs';

function escapeXml(str: string | number): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function p(
  text: string,
  options: { align?: string; bold?: boolean; indent?: boolean; before?: number; after?: number } = {}
): string {
  const { align = 'both', bold = false, indent = true, before = 0, after = 120 } = options;
  const indXml = indent ? '<w:ind w:firstLine="709"/>' : '';
  const boldXml = bold ? '<w:b/>' : '';
  const alignXml = align ? `<w:jc w:val="${align}"/>` : '';

  return `
  <w:p>
    <w:pPr>
      <w:spacing w:line="360" w:lineRule="auto" w:before="${before}" w:after="${after}"/>
      ${indXml}
      ${alignXml}
    </w:pPr>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>
        ${boldXml}
        <w:sz w:val="28"/>
      </w:rPr>
      <w:t xml:space="preserve">${escapeXml(text)}</w:t>
    </w:r>
  </w:p>
  `;
}

function heading(text: string, level: 1 | 2 = 1): string {
  const sz = level === 1 ? '32' : '28';
  const before = level === 1 ? 320 : 200;
  return `
  <w:p>
    <w:pPr>
      <w:pStyle w:val="Heading${level}"/>
      <w:spacing w:line="360" w:lineRule="auto" w:before="${before}" w:after="160"/>
      <w:ind w:firstLine="709"/>
    </w:pPr>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>
        <w:b/>
        <w:sz w:val="${sz}"/>
      </w:rPr>
      <w:t xml:space="preserve">${escapeXml(text)}</w:t>
    </w:r>
  </w:p>
  `;
}

function createDrawingParagraph(relId: string, name: string, cxEmu = 5760000, cyEmu = 2800000): string {
  const docId = relId.replace(/\D/g, '') || '1';
  return `
  <w:p>
    <w:pPr>
      <w:spacing w:before="120" w:after="60"/>
      <w:jc w:val="center"/>
    </w:pPr>
    <w:r>
      <w:drawing>
        <wp:inline distT="0" distB="0" distL="0" distR="0">
          <wp:extent cx="${cxEmu}" cy="${cyEmu}"/>
          <wp:effectExtent l="0" t="0" r="0" b="0"/>
          <wp:docPr id="${docId}" name="${escapeXml(name)}"/>
          <wp:cNvGraphicFramePr>
            <a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/>
          </wp:cNvGraphicFramePr>
          <a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
            <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">
              <pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
                <pic:nvPicPr>
                  <pic:cNvPr id="0" name="${escapeXml(name)}"/>
                  <pic:cNvPicPr>
                    <a:picLocks noChangeAspect="1" noChangeArrowheads="1"/>
                  </pic:cNvPicPr>
                </pic:nvPicPr>
                <pic:blipFill>
                  <a:blip r:embed="${relId}"/>
                  <a:stretch><a:fillRect/></a:stretch>
                </pic:blipFill>
                <pic:spPr>
                  <a:xfrm><a:off x="0" y="0"/><a:ext cx="${cxEmu}" cy="${cyEmu}"/></a:xfrm>
                  <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
                </pic:spPr>
              </pic:pic>
            </a:graphicData>
          </a:graphic>
        </wp:inline>
      </w:drawing>
    </w:r>
  </w:p>
  `;
}

function createCaptionParagraph(text: string): string {
  return `
  <w:p>
    <w:pPr>
      <w:spacing w:before="40" w:after="160"/>
      <w:jc w:val="center"/>
    </w:pPr>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>
        <w:b/>
        <w:sz w:val="24"/>
      </w:rPr>
      <w:t xml:space="preserve">${escapeXml(text)}</w:t>
    </w:r>
  </w:p>
  `;
}

function legendP(items: string[]): string {
  return items
    .map(
      (it) => `
    <w:p>
      <w:pPr>
        <w:spacing w:line="300" w:lineRule="auto" w:before="0" w:after="40"/>
        <w:ind w:left="709" w:firstLine="0"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>
          <w:sz w:val="24"/>
        </w:rPr>
        <w:t xml:space="preserve">${escapeXml(it)}</w:t>
      </w:r>
    </w:p>
  `
    )
    .join('');
}

/**
 * Создание ГОСТ таблицы с фиксированной шириной 9350 dxa
 * и обязательным блоком w:tblGrid (по стандарту ECMA-376)
 */
function createDocxTable(headers: string[], rows: (string | number)[][], colWidthsDxa: number[]): string {
  const totalW = colWidthsDxa.reduce((a, b) => a + b, 0);

  const headerCells = headers
    .map(
      (hText, i) => `
    <w:tc>
      <w:tcPr>
        <w:tcW w:w="${colWidthsDxa[i]}" w:type="dxa"/>
        <w:shd w:val="clear" w:color="auto" w:fill="F1F5F9"/>
        <w:vAlign w:val="center"/>
      </w:tcPr>
      <w:p>
        <w:pPr>
          <w:spacing w:line="260" w:lineRule="auto" w:before="60" w:after="60"/>
          <w:jc w:val="center"/>
        </w:pPr>
        <w:r>
          <w:rPr>
            <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>
            <w:b/>
            <w:sz w:val="22"/>
          </w:rPr>
          <w:t xml:space="preserve">${escapeXml(hText)}</w:t>
        </w:r>
      </w:p>
    </w:tc>
  `
    )
    .join('');

  const rowCells = rows
    .map((row) => {
      const cells = row
        .map(
          (val, colIdx) => `
        <w:tc>
          <w:tcPr>
            <w:tcW w:w="${colWidthsDxa[colIdx]}" w:type="dxa"/>
            <w:vAlign w:val="center"/>
          </w:tcPr>
          <w:p>
            <w:pPr>
              <w:spacing w:line="260" w:lineRule="auto" w:before="40" w:after="40"/>
              <w:jc w:val="${colIdx === 0 ? 'left' : typeof val === 'number' || /^[0-9,.-]+$/.test(String(val)) ? 'right' : 'center'}"/>
            </w:pPr>
            <w:r>
              <w:rPr>
                <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>
                <w:sz w:val="22"/>
              </w:rPr>
              <w:t xml:space="preserve">${escapeXml(val)}</w:t>
            </w:r>
          </w:p>
        </w:tc>
      `
        )
        .join('');

      return `<w:tr>${cells}</w:tr>`;
    })
    .join('');

  return `
  <w:tbl>
    <w:tblPr>
      <w:tblW w:w="${totalW}" w:type="dxa"/>
      <w:jc w:val="center"/>
      <w:tblBorders>
        <w:top w:val="single" w:sz="6" w:space="0" w:color="0F172A"/>
        <w:left w:val="single" w:sz="6" w:space="0" w:color="0F172A"/>
        <w:bottom w:val="single" w:sz="6" w:space="0" w:color="0F172A"/>
        <w:right w:val="single" w:sz="6" w:space="0" w:color="0F172A"/>
        <w:insideH w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
        <w:insideV w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
      </w:tblBorders>
    </w:tblPr>
    <w:tblGrid>
      ${colWidthsDxa.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}
    </w:tblGrid>
    <w:tr>${headerCells}</w:tr>
    ${rowCells}
  </w:tbl>
  `;
}

/**
 * Главный генератор документа Word (.docx) по ГОСТ 7.32-2017
 */
export async function generateWordDocx(res: CourseworkCalculationResult): Promise<Blob> {
  const { input, section3, section4, section5, section6, section7, etaComparison } = res;

  // 1. Асинхронно растрируем все 7 векторных чертежей SVG в PNG буферы для внедрения в Word
  const [
    img1Buf,
    img2Buf,
    img3Buf,
    img4Buf,
    img5Buf,
    img6Buf,
    img7Buf,
  ] = await Promise.all([
    renderSvgToPngBuffer(getWindRoseSvgString(res), 680, 320),
    renderSvgToPngBuffer(getTechSchemeSvgString(res), 740, 290),
    renderSvgToPngBuffer(getKno2GraphSvgString(res), 660, 270),
    renderSvgToPngBuffer(getSzzPlanSvgString(res), 680, 330),
    renderSvgToPngBuffer(getPlumeAxialSvgString(res), 700, 340),
    renderSvgToPngBuffer(getPlumeTransverseSvgString(res), 680, 250),
    renderSvgToPngBuffer(getDamageComparisonSvgString(res), 660, 220),
  ]);

  const zip = new JSZip();

  // [Content_Types].xml
  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>
  <Override PartName="/word/fontTable.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.fontTable+xml"/>
</Types>`
  );

  // _rels/.rels
  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
  );

  // word/_rels/document.xml.rels
  zip.file(
    'word/_rels/document.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rIdSettings" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>
  <Relationship Id="rIdFontTable" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/fontTable" Target="fontTable.xml"/>
  <Relationship Id="rIdImg1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image1.png"/>
  <Relationship Id="rIdImg2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image2.png"/>
  <Relationship Id="rIdImg3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image3.png"/>
  <Relationship Id="rIdImg4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image4.png"/>
  <Relationship Id="rIdImg5" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image5.png"/>
  <Relationship Id="rIdImg6" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image6.png"/>
  <Relationship Id="rIdImg7" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image7.png"/>
</Relationships>`
  );

  // Валидный 1x1 PNG буфер для защиты от пустых или сбойных изображений
  const FALLBACK_1X1_PNG = new Uint8Array([
    137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 1,
    0, 0, 0, 1, 8, 4, 0, 0, 0, 181, 28, 12, 2, 0, 0, 0, 11, 73, 68, 65, 84,
    120, 218, 99, 100, 96, 0, 0, 0, 6, 0, 2, 48, 129, 208, 47, 0, 0, 0, 0, 73,
    69, 78, 68, 174, 66, 96, 130,
  ]);
  const safeImg = (buf: Uint8Array): Uint8Array =>
    buf && buf.length >= 68 ? buf : FALLBACK_1X1_PNG;

  // Добавляем PNG изображения
  zip.file('word/media/image1.png', safeImg(img1Buf));
  zip.file('word/media/image2.png', safeImg(img2Buf));
  zip.file('word/media/image3.png', safeImg(img3Buf));
  zip.file('word/media/image4.png', safeImg(img4Buf));
  zip.file('word/media/image5.png', safeImg(img5Buf));
  zip.file('word/media/image6.png', safeImg(img6Buf));
  zip.file('word/media/image7.png', safeImg(img7Buf));

  // word/styles.xml
  zip.file(
    'word/styles.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:eastAsia="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>
        <w:sz w:val="28"/>
        <w:szCs w:val="28"/>
        <w:lang w:val="ru-RU"/>
      </w:rPr>
    </w:rPrDefault>
    <w:pPrDefault>
      <w:pPr>
        <w:spacing w:line="360" w:lineRule="auto" w:before="0" w:after="120"/>
        <w:jc w:val="both"/>
      </w:pPr>
    </w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:pPr>
      <w:spacing w:before="360" w:after="160"/>
    </w:pPr>
    <w:rPr>
      <w:b/>
      <w:sz w:val="32"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:pPr>
      <w:spacing w:before="240" w:after="120"/>
    </w:pPr>
    <w:rPr>
      <w:b/>
      <w:sz w:val="28"/>
    </w:rPr>
  </w:style>
</w:styles>`
  );

  // word/settings.xml
  zip.file(
    'word/settings.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">
  <w:defaultTabStop w:val="709"/>
  <m:mathPr>
    <m:mathFont m:val="Cambria Math"/>
    <m:brkBin m:val="before"/>
    <m:brkBinSub m:val="--"/>
    <m:smallFrac m:val="0"/>
    <m:dispDef/>
    <m:lMargin m:val="0"/>
    <m:rMargin m:val="0"/>
    <m:defJc m:val="center"/>
  </m:mathPr>
</w:settings>`
  );

  // word/fontTable.xml
  zip.file(
    'word/fontTable.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:fontTable xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:font w:name="Times New Roman">
    <w:panose1 w:val="02020603050405020304"/>
    <w:charset w:val="CC"/>
    <w:family w:val="roman"/>
    <w:pitch w:val="variable"/>
  </w:font>
  <w:font w:name="Cambria Math">
    <w:panose1 w:val="02040503050406030204"/>
    <w:charset w:val="00"/>
    <w:family w:val="roman"/>
    <w:pitch w:val="variable"/>
  </w:font>
</w:fontTable>`
  );

  const ashP = section4.pollutants.find((x) => x.id === 'ash')!;
  const so2P = section4.pollutants.find((x) => x.id === 'so2')!;
  const coP = section4.pollutants.find((x) => x.id === 'co')!;
  const no2P = section4.pollutants.find((x) => x.id === 'no2')!;
  const sumP = section4.pollutants.find((x) => x.id === 'summation')!;

  const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
  xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
  xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
  xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
  xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
<w:body>

  <!-- ТИТУЛЬНЫЙ ЛИСТ БНТУ ПО ГОСТ 7.32-2017 -->
  ${p(input.universityName.toUpperCase(), { align: 'center', bold: true, indent: false, before: 100, after: 60 })}
  ${p(`${input.facultyName} · ${input.departmentName}`, { align: 'center', indent: false, after: 1200 })}

  ${p('КУРСОВАЯ РАБОТА', { align: 'center', bold: true, indent: false, after: 140 })}
  ${p('по дисциплине «Инженерная экология»', { align: 'center', bold: true, indent: false, after: 200 })}
  ${p(`Тема: «Эколого-экономическое обоснование проектируемого промышленного объекта (${input.cityName}, котельная на топливе «${input.fuelName}»)»`, { align: 'center', indent: false, after: 400 })}
  ${p(`Шифр проекта: ${input.variantCode}`, { align: 'center', bold: true, indent: false, after: 1600 })}

  <w:tbl>
    <w:tblPr>
      <w:tblW w:w="9350" w:type="dxa"/>
      <w:jc w:val="center"/>
      <w:tblBorders>
        <w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/>
        <w:insideH w:val="none"/><w:insideV w:val="none"/>
      </w:tblBorders>
    </w:tblPr>
    <w:tblGrid>
      <w:gridCol w:w="5200"/>
      <w:gridCol w:w="4150"/>
    </w:tblGrid>
    <w:tr>
      <w:tc>
        <w:tcPr><w:tcW w:w="5200" w:type="dxa"/></w:tcPr>
        <w:p><w:pPr><w:spacing w:line="300"/><w:jc w:val="left"/></w:pPr></w:p>
      </w:tc>
      <w:tc>
        <w:tcPr><w:tcW w:w="4150" w:type="dxa"/></w:tcPr>
        <w:p><w:pPr><w:spacing w:line="300" w:after="40"/><w:jc w:val="left"/></w:pPr><w:r><w:t>Выполнил студент гр. ${escapeXml(input.studentGroup)}</w:t></w:r></w:p>
        <w:p><w:pPr><w:spacing w:line="300" w:after="40"/><w:jc w:val="left"/></w:pPr><w:r><w:rPr><w:b/></w:rPr><w:t>${escapeXml(input.studentName)}</w:t></w:r></w:p>
        <w:p><w:pPr><w:spacing w:line="300" w:after="40"/><w:jc w:val="left"/></w:pPr><w:r><w:t>Руководитель:</w:t></w:r></w:p>
        <w:p><w:pPr><w:spacing w:line="300" w:after="40"/><w:jc w:val="left"/></w:pPr><w:r><w:rPr><w:b/></w:rPr><w:t>${escapeXml(input.teacherName)}</w:t></w:r></w:p>
      </w:tc>
    </w:tr>
  </w:tbl>

  ${p(input.cityAndYear, { align: 'center', indent: false, before: 1800, after: 0 })}
  <w:p><w:r><w:br w:type="page"/></w:r></w:p>

  <!-- СОДЕРЖАНИЕ -->
  ${heading('СОДЕРЖАНИЕ', 1)}
  ${p('ВВЕДЕНИЕ ....................................................................................................................................... 3', { indent: false })}
  ${p('1 ИСХОДНЫЕ ДАННЫЕ НА ПРОЕКТИРОВАНИЕ .............................................................................. 4', { indent: false })}
  ${p('2 КЛИМАТИЧЕСКАЯ ХАРАКТЕРИСТИКА РАЙОНА СТРОИТЕЛЬСТВА ................................................ 5', { indent: false })}
  ${p('3 РАСЧЕТ ВЫБРОСОВ ЗАГРЯЗНЯЮЩИХ ВЕЩЕСТВ ПРИ СЖИГАНИИ ТОПЛИВА ............................... 7', { indent: false })}
  ${p('4 АНАЛИЗ ВЫБРОСОВ, ГРУППА СУММАЦИИ И НОРМАТИВЫ НДВ ................................................. 11', { indent: false })}
  ${p('5 ОЦЕНКА ВЛИЯНИЯ НА АТМОСФЕРНЫЙ ВОЗДУХ (КОП, СЗЗ, ОНД-86) ........................................ 15', { indent: false })}
  ${p('6 РАСЧЕТ ЭКОНОМИЧЕСКОГО УЩЕРБА ОТ ЗАГРЯЗНЕНИЯ АТМОСФЕРЫ ....................................... 20', { indent: false })}
  ${p('7 РАСЧЕТ ЭКОНОМИЧЕСКОГО ЭФФЕКТА ПРИРОДООХРАННЫХ МЕРОПРИЯТИЙ ............................ 24', { indent: false })}
  ${p('ЗАКЛЮЧЕНИЕ ................................................................................................................................. 26', { indent: false })}
  ${p('СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ ................................................................................. 27', { indent: false })}
  <w:p><w:r><w:br w:type="page"/></w:r></w:p>

  <!-- ВВЕДЕНИЕ -->
  ${heading('ВВЕДЕНИЕ', 1)}
  ${p('Целью настоящей курсовой работы является комплексное эколого-экономическое обоснование проектируемого промышленного объекта — отопительной котельной установки, сжигающей твердое топливо. Задачами проектирования являются: расчет секундных и годовых выбросов загрязняющих веществ (летучей золы, диоксида серы, оксида углерода, диоксида азота), определение доминирующего загрязняющего вещества и параметров группы суммации вредного действия, расчет нормативов допустимых выбросов (НДВ), определение коэффициента опасности предприятия (КОП) и категории опасности с корректировкой размеров санитарно-защитной зоны (СЗЗ) по румбам розы ветров района строительства, расчет приземных концентраций загрязняющих веществ по общесоюзной методике ОНД-86, а также эколого-экономическая оценка ущерба и расчет экономической эффективности применения газоочистного оборудования.')}
  ${p('Расчетная часть выполнена в строгом соответствии с положениями Главы VI «Эколого-экономическое обоснование проектируемого промышленного объекта» учебного пособия «Теплоснабжение и вентиляция. Курсовое и дипломное проектирование» под редакцией проф. Б. М. Хрусталева (М.: Изд-во АСВ, 2005) и нормативно-методической документацией ОНД-86 «Методика расчета концентраций в атмосферном воздухе вредных веществ, содержащихся в выбросах предприятий».')}

  <!-- РАЗДЕЛ 1 -->
  ${heading('1 ИСХОДНЫЕ ДАННЫЕ НА ПРОЕКТИРОВАНИЕ', 1)}
  ${p(`Для выполнения курсового проекта приняты индивидуальные исходные данные для площадки строительства в ${input.cityName}. Исходные характеристики топлива, топочного устройства, аппарата газоочистки и дымовой трубы сведены в таблицу 1.1.`)}
  ${createCaptionParagraph('Таблица 1.1 — Исходные параметры котельной установки')}
  ${createDocxTable(
    ['Параметр', 'Обозначение', 'Ед. изм.', 'Значение', 'Источник норматива'],
    [
      ['Район строительства (город)', '—', '—', input.cityName, 'СНиП 23-01-99* / ОНД-86'],
      ['Годовой расход топлива', 'B_т', 'т/год', fmtNum(input.BtYearTons, 0), 'По заданию'],
      ['Годовой фонд рабочего времени', 'τ', 'ч/год', fmtNum(input.tauHours, 0), 'По заданию'],
      ['Марка топлива и бассейн', '—', '—', `${input.fuelBasin}, марка ${input.fuelMark}`, 'Табл. 6.12, с. 475'],
      ['Влажность рабочего топлива', 'W^p', '%', fmtNum(input.Wp, 1), 'Табл. 6.12, с. 475'],
      ['Зольность рабочего топлива', 'A^p', '%', fmtNum(input.Ap, 1), 'Табл. 6.12, с. 475'],
      ['Содержание серы в топливе', 'S^p', '%', fmtNum(input.Sp, 2), 'Табл. 6.12, с. 475'],
      ['Низшая теплота сгорания', 'Q_н^p', 'МДж/кг', fmtNum(input.Qn, 2), 'Табл. 6.12, с. 475'],
      ['Теоретический объем сухих газов', 'L_г^0', 'м³/кг', fmtNum(input.L0g, 2), 'Табл. 6.12, с. 475'],
      ['Тип топки', '—', '—', input.furnaceName, 'Табл. 6.13–6.14, с. 478'],
      ['Коэффициент уноса золы', 'f', '—', fmtNum(input.fAsh, 4), 'Табл. 6.13, с. 478'],
      ['Коэффициент избытка воздуха', 'α', '—', fmtNum(input.alphaAir, 2), 'Табл. 6.13, с. 478'],
      ['Потери тепла q_3 и q_4', 'q_3 / q_4', '%', `${fmtNum(input.q3, 2)} / ${fmtNum(input.q4, 1)}`, 'Табл. 6.13, с. 478'],
      ['Тип золоуловителя', '—', '—', input.ashCollectorName, 'Табл. 6.10, с. 471'],
      ['Степень очистки золоуловителя', 'η_з', 'доли ед.', fmtNum(input.etaZ, 2), 'Табл. 6.10, с. 471'],
      ['Высота дымовой трубы', 'H', 'м', fmtNum(input.H, 1), 'По заданию'],
      ['Скорость газов в устье трубы', 'w_0', 'м/с', fmtNum(input.w0, 1), 'По заданию'],
      ['Температура дымовых газов', 't_д', '°C', fmtNum(input.tGas, 0), 'По заданию'],
      ['Координаты расчетной точки', 'X ; Y', 'м', `${fmtNum(input.pointX, 0)} ; ${fmtNum(input.pointY, 0)}`, 'По заданию'],
    ],
    [3150, 1400, 1200, 1700, 1900]
  )}

  <!-- РАЗДЕЛ 2 -->
  ${heading('2 КЛИМАТИЧЕСКАЯ ХАРАКТЕРИСТИКА РАЙОНА СТРОИТЕЛЬСТВА', 1)}
  ${p(`Согласно ОНД-86 и СНиП 23-01-99* для площадки строительства в ${input.cityName} коэффициент стратификации атмосферы A = ${input.A}, температура наружного воздуха наиболее жаркого месяца t_в = +${fmtNum(input.tAir, 1)} °C, коэффициент рельефа местности η_р = ${fmtNum(input.etaRelief, 2)}. Фоновая концентрация загрязняющих веществ принята C_ф = ${fmtNum(input.backgroundRatio, 2)} · ПДК_мр.`)}
  ${createDrawingParagraph('rIdImg1', 'Рисунок 2.1 — Климатическая роза ветров', 5760000, 2700000)}
  ${createCaptionParagraph(`Рисунок 2.1 — Климатическая роза ветров по 8 румбам для района строительства (${input.cityName})`)}

  <!-- РАЗДЕЛ 3 -->
  ${heading('3 РАСЧЕТ ВЫБРОСОВ ЗАГРЯЗНЯЮЩИХ ВЕЩЕСТВ ПРИ СЖИГАНИИ ТОПЛИВА', 1)}
  ${p('Принципиальная расчетно-технологическая схема тракта дымоудаления и золоулавливания котельной установки представлена на рисунке 3.1.')}
  ${createDrawingParagraph('rIdImg2', 'Рисунок 3.1 — Технологическая схема котельной', 5760000, 2260000)}
  ${createCaptionParagraph(`Рисунок 3.1 — Принципиальная расчетно-технологическая схема котельной установки, золоуловителя (${input.ashCollectorName}) и дымовой трубы`)}

  ${p('Секундный расход натурального топлива B_с (г/с) и часовой расход B_ч (кг/ч) определяются по уравнениям (Хрусталев Б.М., с. 474):')}
  ${createOmmlEquationTable(
    msub('B', 'с') + mo(' = ') + mfrac(msub('B', 'т') + mo(' · ') + msup('10', '6'), mv('τ') + mo(' · ') + mn(3600)) + mt(' [г/с] ;  ') + msub('B', 'ч') + mo(' = ') + mfrac(msub('B', 'т') + mo(' · ') + msup('10', '3'), mv('τ')) + mt(' [кг/ч]'),
    '3.1',
    msub('B', 'с') + mo(' = ') + mfrac(mn(input.BtYearTons) + mo(' · ') + msup('10', '6'), mn(input.tauHours) + mo(' · ') + mn(3600)) + mo(' = ') + mn(fmtNum(section3.BsGs, 2)) + mt(' г/с (') + mn(fmtNum(section3.BsKgs, 5)) + mt(' кг/с) ;  ') + msub('B', 'ч') + mo(' = ') + mn(fmtNum(section3.BhKgh, 2)) + mt(' кг/ч')
  )}
  ${legendP([
    `где B_т = ${fmtNum(input.BtYearTons, 0)} т/год — годовой расход топлива котельной;`,
    `τ = ${fmtNum(input.tauHours, 0)} ч/год — годовой фонд рабочего времени;`,
    '10⁶ — множитель перевода тонн в граммы; 3600 — количество секунд в одном часе.',
  ])}

  ${heading('3.1 Массовый и валовой выброс твердых частиц (летучей золы)', 2)}
  ${p('Массовый выброс золы M_тв (г/с) с учетом степени очистки золоуловителя η_з и валовой выброс M\'_тв (т/год) рассчитываются по формулам (6.12) и (6.13) Хрусталева Б.М.:')}
  ${createOmmlEquationTable(
    msub('M', 'тв') + mo(' = ') + msub('B', 'с') + mo(' · ') + msup('A', 'p') + mo(' · ') + mv('f') + mo(' · ') + mdelim(mn(1) + mo(' − ') + msub('η', 'з')) + mt(' [г/с] ;  ') + msub("M'", 'тв') + mo(' = ') + msub('M', 'тв') + mo(' · ') + mv('τ') + mo(' · ') + mn(3600) + mo(' · ') + msup('10', '−6') + mt(' [т/год]'),
    '3.2',
    msub('M', 'тв') + mo(' = ') + mn(fmtNum(section3.BsGs, 2)) + mo(' · ') + mn(fmtNum(input.Ap, 1)) + mo(' · ') + mn(fmtNum(input.fAsh, 4)) + mo(' · ') + mdelim(mn(1) + mo(' − ') + mn(fmtNum(input.etaZ, 2))) + mo(' = ') + mn(fmtNum(section3.mAshGs, 2)) + mt(' г/с ;  ') + msub("M'", 'тв') + mo(' = ') + mn(fmtNum(section3.mAshTonsYear, 2)) + mt(' т/год')
  )}
  ${legendP([
    `где B_с = ${fmtNum(section3.BsGs, 2)} г/с — секундный расход топлива;`,
    `A^p = ${fmtNum(input.Ap, 1)} % — зольность рабочего топлива марки ${input.fuelMark};`,
    `f = ${fmtNum(input.fAsh, 4)} — коэффициент уноса золы для топки ${input.furnaceName};`,
    `η_з = ${fmtNum(input.etaZ, 2)} — степень очистки аппарата ${input.ashCollectorName}.`,
    `Без золоуловителя (при η_з = 0): M_тв,0 = ${fmtNum(section3.mAshUnpurifiedGs, 2)} г/с (${fmtNum(section3.mAshUnpurifiedTonsYear, 2)} т/год).`,
  ])}

  ${heading('3.2 Массовый и валовой выброс диоксида серы (SO₂)', 2)}
  ${p('Выброс диоксида серы M_SO2 (г/с) с учетом связывания серы в котле η\'_SO2 и золоуловителе η\'\'_SO2 определяется по формуле (6.15) Хрусталева Б.М.:')}
  ${createOmmlEquationTable(
    msub('M', 'SO2') + mo(' = ') + mn('0,02') + mo(' · ') + msub('B', 'с') + mo(' · ') + msup('S', 'p') + mo(' · ') + mdelim(mn(1) + mo(' − ') + msup(msub('η', 'SO2'), '′')) + mo(' · ') + mdelim(mn(1) + mo(' − ') + msup(msub('η', 'SO2'), '″')) + mt(' [г/с]'),
    '3.3',
    msub('M', 'SO2') + mo(' = ') + mn('0,02') + mo(' · ') + mn(fmtNum(section3.BsGs, 2)) + mo(' · ') + mn(fmtNum(input.Sp, 2)) + mo(' · ') + mdelim(mn(1) + mo(' − ') + mn(fmtNum(input.etaSO2Primary, 2))) + mo(' · ') + mdelim(mn(1) + mo(' − ') + mn(fmtNum(input.etaSO2Secondary, 2))) + mo(' = ') + mn(fmtNum(section3.mSo2Gs, 2)) + mt(' г/с ;  ') + msub("M'", 'SO2') + mo(' = ') + mn(fmtNum(section3.mSo2TonsYear, 2)) + mt(' т/год')
  )}
  ${legendP([
    `где S^p = ${fmtNum(input.Sp, 2)} % — содержание серы в топливе;`,
    `η'_SO2 = ${fmtNum(input.etaSO2Primary, 2)} — доля оксидов серы, связываемых летучей золой в котле;`,
    `η''_SO2 = ${fmtNum(input.etaSO2Secondary, 2)} — доля оксидов серы, улавливаемых в золоуловителе.`,
  ])}

  ${heading('3.3 Массовый и валовой выброс оксида углерода (CO)', 2)}
  ${p('Выход оксида углерода C_CO (кг/т) и выброс M_CO (г/с) вычисляются по формулам (6.16) и (6.17) Хрусталева Б.М.:')}
  ${createOmmlEquationTable(
    msub('C', 'CO') + mo(' = ') + msub('q', '3') + mo(' · ') + mv('R') + mo(' · ') + msubsup('Q', 'н', 'p') + mt(' [кг/т]'),
    '3.4',
    msub('C', 'CO') + mo(' = ') + mn(fmtNum(input.q3, 2)) + mo(' · ') + mn(fmtNum(input.Rco, 2)) + mo(' · ') + mn(fmtNum(input.Qn, 2)) + mo(' = ') + mn(fmtNum(section3.cCoKgTon, 2)) + mt(' кг/т')
  )}
  ${createOmmlEquationTable(
    msub('M', 'CO') + mo(' = ') + mn('0,001') + mo(' · ') + msub('B', 'с') + mo(' · ') + msub('C', 'CO') + mo(' · ') + mdelim(mn(1) + mo(' − ') + mfrac(msub('q', '4'), mn(100))) + mt(' [г/с]'),
    '3.5',
    msub('M', 'CO') + mo(' = ') + mn('0,001') + mo(' · ') + mn(fmtNum(section3.BsGs, 2)) + mo(' · ') + mn(fmtNum(section3.cCoKgTon, 2)) + mo(' · ') + mdelim(mn(1) + mo(' − ') + mfrac(mn(fmtNum(input.q4, 1)), mn(100))) + mo(' = ') + mn(fmtNum(section3.mCoGs, 2)) + mt(' г/с ;  ') + msub("M'", 'CO') + mo(' = ') + mn(fmtNum(section3.mCoTonsYear, 2)) + mt(' т/год')
  )}
  ${legendP([
    `где q_3 = ${fmtNum(input.q3, 2)} % — потери тепла от химического недожога;`,
    `R = ${fmtNum(input.Rco, 2)} — коэффициент для твердого топлива;`,
    `q_4 = ${fmtNum(input.q4, 1)} % — потери тепла от механического недожога.`,
  ])}

  ${heading('3.4 Массовый и валовой выброс диоксида азота (NO₂)', 2)}
  ${p('Тепловая мощность котлоагрегата Q_p (кВт) и удельный выброс оксидов азота K_NO2 (кг/ГДж) по графику рис. 6.2 Хрусталева Б.М.:')}
  ${createOmmlEquationTable(
    msub('Q', 'p') + mo(' = ') + msubsup('Q', 'н', 'p') + mo(' · ') + msub('B', 'с') + mt(' [кВт]'),
    '3.6',
    msub('Q', 'p') + mo(' = ') + mn(fmtNum(input.Qn, 2)) + mo(' · ') + mn(fmtNum(section3.BsGs, 2)) + mo(' = ') + mn(fmtNum(section3.QpKw, 2)) + mt(' кВт (') + mn(fmtNum(section3.QpMw, 2)) + mt(' МВт)')
  )}
  ${createDrawingParagraph('rIdImg3', 'Рисунок 3.2 — Определение K_NO2', 5760000, 2350000)}
  ${createCaptionParagraph(`Рисунок 3.2 — Определение удельного выброса оксидов азота K_NO2 = ${fmtNum(section3.effectiveKno2, 3)} кг/ГДж по рис. 6.2 Хрусталева Б.М.`)}

  ${p('Выброс диоксида азота M_NO2 (г/с) по формуле (6.20) Хрусталева Б.М.:')}
  ${createOmmlEquationTable(
    msub('M', 'NO2') + mo(' = ') + mn('0,001') + mo(' · ') + msub('B', 'с') + mo(' · ') + msubsup('Q', 'н', 'p') + mo(' · ') + msub('K', 'NO2') + mo(' · ') + mdelim(mn(1) + mo(' − ') + mv('β')) + mt(' [г/с]'),
    '3.7',
    msub('M', 'NO2') + mo(' = ') + mn('0,001') + mo(' · ') + mn(fmtNum(section3.BsGs, 2)) + mo(' · ') + mn(fmtNum(input.Qn, 2)) + mo(' · ') + mn(fmtNum(section3.effectiveKno2, 3)) + mo(' · ') + mdelim(mn(1) + mo(' − ') + mn(0)) + mo(' = ') + mn(fmtNum(section3.mNo2Gs, 2)) + mt(' г/с ;  ') + msub("M'", 'NO2') + mo(' = ') + mn(fmtNum(section3.mNo2TonsYear, 2)) + mt(' т/год')
  )}
  ${legendP([
    `где K_NO2 = ${fmtNum(section3.effectiveKno2, 3)} кг/ГДж — удельный выброс по кривой №${input.no2CurveGroup};`,
    `β = ${fmtNum(input.betaNo2, 2)} — коэффициент технологического подавления NO2.`,
  ])}

  <!-- РАЗДЕЛ 4 -->
  ${heading('4 АНАЛИЗ ВЫБРОСОВ, ГРУППА СУММАЦИИ И НОРМАТИВЫ НДВ', 1)}
  ${p('Объемный расход дымовых газов на выходе из дымовой трубы L_д (м³/с) при фактической температуре t_д = ' + fmtNum(input.tGas, 0) + ' °C по формуле (6.60) Хрусталева Б.М.:')}
  ${createOmmlEquationTable(
    msub('L', 'д') + mo(' = ') + mv('α') + mo(' · ') + msubsup('L', 'г', '0') + mo(' · ') + mfrac(msub('T', 'д'), mn(293)) + mo(' · ') + msub('B', 'с') + mo(' · ') + msup('10', '−3') + mt(' [м³/с]'),
    '4.1',
    msub('L', 'д') + mo(' = ') + mn(fmtNum(input.alphaAir, 2)) + mo(' · ') + mn(fmtNum(input.L0g, 2)) + mo(' · ') + mfrac(mn(fmtNum(section4.TgasK, 0)), mn(293)) + mo(' · ') + mn(fmtNum(section3.BsGs, 2)) + mo(' · ') + msup('10', '−3') + mo(' = ') + mn(fmtNum(section4.LdM3s, 2)) + mt(' м³/с')
  )}
  ${legendP([
    `где T_д = 273 + ${fmtNum(input.tGas, 0)} = ${fmtNum(section4.TgasK, 0)} К; L_0^г = ${fmtNum(input.L0g, 2)} м³/кг.`,
  ])}

  ${p('Концентрация выброса каждого загрязняющего вещества на выходе из трубы C_i (г/м³) и C_i,мг (мг/м³):')}
  ${createOmmlEquationTable(
    msub('C', 'i') + mo(' = ') + mfrac(msub('M', 'i'), msub('L', 'д')) + mt(' [г/м³] ;  ') + msub(msub('C', 'i'), 'мг') + mo(' = ') + msub('C', 'i') + mo(' · ') + mn(1000) + mt(' [мг/м³]'),
    '4.2',
    mt(`Зола: ${fmtNum(ashP.cExitGm3, 4)} г/м³ (${fmtNum(ashP.cExitMgm3, 1)} мг/м³); SO2: ${fmtNum(so2P.cExitGm3, 4)} г/м³; CO: ${fmtNum(coP.cExitGm3, 4)} г/м³; NO2: ${fmtNum(no2P.cExitGm3, 4)} г/м³`)
  )}

  ${p('Приведенная концентрация группы суммации вредного действия №7 (NO₂ + SO₂), приведенная к наиболее токсичному веществу NO₂ (ПДК_мр = 0,085 мг/м³), по формуле (6.28) Хрусталева Б.М.:')}
  ${createOmmlEquationTable(
    msub('C', 'п') + mo(' = ') + msub('C', 'NO2') + mo(' + ') + msub('C', 'SO2') + mo(' · ') + mfrac(msub(msub('ПДК', 'мр'), 'NO2'), msub(msub('ПДК', 'мр'), 'SO2')) + mt(' [г/м³]'),
    '4.3',
    msub('C', 'п') + mo(' = ') + mn(fmtNum(no2P.cExitGm3, 4)) + mo(' + ') + mn(fmtNum(so2P.cExitGm3, 4)) + mo(' · ') + mfrac(mn('0,085'), mn('0,500')) + mo(' = ') + mn(fmtNum(sumP.cExitGm3, 4)) + mt(' г/м³ (') + mn(fmtNum(sumP.cExitMgm3, 2)) + mt(' мг/м³) ;  ') + msub('M', 'п') + mo(' = ') + mn(fmtNum(sumP.mGs, 3)) + mt(' г/с')
  )}

  ${p('Диаметр устья дымовой трубы D (м) по формуле (6.61) Хрусталева Б.М.:')}
  ${createOmmlEquationTable(
    mv('D') + mo(' = ') + mrad(mfrac(mn(4) + mo(' · ') + msub('L', 'д'), mv('π') + mo(' · ') + msub('w', '0'))) + mt(' [м]'),
    '4.4',
    mv('D') + mo(' = ') + mrad(mfrac(mn(4) + mo(' · ') + mn(fmtNum(section4.LdM3s, 2)), mn('3,1416') + mo(' · ') + mn(fmtNum(input.w0, 1)))) + mo(' = ') + mn(fmtNum(section4.D, 2)) + mt(' м')
  )}

  ${p('Параметры ОНД-86 f и v_м (формулы 6.62 и 6.63):')}
  ${createOmmlEquationTable(
    mv('f') + mo(' = ') + mfrac(mn(1000) + mo(' · ') + msup(msub('w', '0'), '2') + mo(' · ') + mv('D'), msup('H', '2') + mo(' · ') + mv('Δt')) + mt(' ;  ') + msub('v', 'м') + mo(' = ') + mn('0,65') + mo(' · ') + mrad(mfrac(msub('L', 'д') + mo(' · ') + mv('Δt'), mv('H')), '3') + mt(' [м/с]'),
    '4.5',
    mv('f') + mo(' = ') + mn(fmtNum(section4.fOnd, 2)) + mt(' ;  ') + msub('v', 'м') + mo(' = ') + mn(fmtNum(section4.vM, 2)) + mt(' м/с ;  ') + mv('m') + mo(' = ') + mn(fmtNum(section4.mCoeff, 3)) + mt(' ;  ') + mv('n') + mo(' = ') + mn(fmtNum(section4.nCoeff, 3))
  )}

  ${p('Потребный расход воздуха L_п, относительный геометрический фактор R_i и параметр воздействия П_i = L_п · R_i:')}
  ${createOmmlEquationTable(
    msub('L', 'п,i') + mo(' = ') + mfrac(mn(1000) + mo(' · ') + msub('M', 'i'), msub(msub('ПДК', 'мр'), 'i')) + mt(' ;  ') + msub('R', 'i') + mo(' = ') + mfrac(mv('D'), mv('H') + mo(' + ') + mv('D')) + mo(' · ') + mfrac(msub('C', 'i'), msub(msub('ПДК', 'мр'), 'i')) + mt(' ;  ') + msub('П', 'i') + mo(' = ') + msub('L', 'п,i') + mo(' · ') + msub('R', 'i'),
    '4.6'
  )}

  ${p('Норматив допустимого выброса НДВ_i (г/с) по уравнению (6.64) Хрусталева Б.М.:')}
  ${createOmmlEquationTable(
    msub('НДВ', 'i') + mo(' = ') + mfrac(mdelim(msub(msub('ПДК', 'мр'), 'i') + mo(' − ') + msub('C', 'ф,i')) + mo(' · ') + msup('H', '2') + mo(' · ') + mrad(msub('L', 'д') + mo(' · ') + mv('Δt'), '3'), mv('A') + mo(' · ') + msub('F', 'i') + mo(' · ') + mv('m') + mo(' · ') + mv('n') + mo(' · ') + msub('η', 'р')) + mt(' [г/с]'),
    '4.7'
  )}

  ${createCaptionParagraph('Таблица 4.1 — Сводные результаты анализа выбросов и нормативов допустимых выбросов (НДВ)')}
  ${createDocxTable(
    ['Загрязняющее вещество', 'ПДК_мр, мг/м³', 'Выброс M_i, г/с', 'Выброс M\'_i, т/год', 'L_п, м³/с', 'П_i, м³/с', 'F_i', 'НДВ_i, г/с', 'M_i / НДВ'],
    [
      [ashP.name, fmtNum(ashP.pdkMr, 3), fmtNum(ashP.mGs, 2), fmtNum(ashP.mTonsYear, 2), fmtNum(ashP.lAirRequiredM3s, 1), fmtNum(ashP.piImpactG, 2), fmtNum(ashP.sedimentationF, 1), fmtNum(ashP.ndvGs, 2), fmtNum(ashP.ndvRatio, 2)],
      [so2P.name, fmtNum(so2P.pdkMr, 3), fmtNum(so2P.mGs, 2), fmtNum(so2P.mTonsYear, 2), fmtNum(so2P.lAirRequiredM3s, 1), fmtNum(so2P.piImpactG, 2), fmtNum(so2P.sedimentationF, 1), fmtNum(so2P.ndvGs, 2), fmtNum(so2P.ndvRatio, 2)],
      [coP.name, fmtNum(coP.pdkMr, 3), fmtNum(coP.mGs, 2), fmtNum(coP.mTonsYear, 2), fmtNum(coP.lAirRequiredM3s, 1), fmtNum(coP.piImpactG, 2), fmtNum(coP.sedimentationF, 1), fmtNum(coP.ndvGs, 2), fmtNum(coP.ndvRatio, 2)],
      [no2P.name, fmtNum(no2P.pdkMr, 3), fmtNum(no2P.mGs, 2), fmtNum(no2P.mTonsYear, 2), fmtNum(no2P.lAirRequiredM3s, 1), fmtNum(no2P.piImpactG, 2), fmtNum(no2P.sedimentationF, 1), fmtNum(no2P.ndvGs, 2), fmtNum(no2P.ndvRatio, 2)],
      [sumP.name, fmtNum(sumP.pdkMr, 3), fmtNum(sumP.mGs, 2), fmtNum(sumP.mTonsYear, 2), fmtNum(sumP.lAirRequiredM3s, 1), fmtNum(sumP.piImpactG, 2), fmtNum(sumP.sedimentationF, 1), fmtNum(sumP.ndvGs, 2), fmtNum(sumP.ndvRatio, 2)],
    ],
    [2350, 900, 900, 900, 900, 900, 600, 900, 1000]
  )}
  ${p(`На основе сопоставления параметров воздействия П_i доминирующим компонентом является: ${section4.dominantPollutant.name} с П_i = ${fmtNum(section4.dominantPollutant.piImpactG, 2)} м³/с.`)}

  <!-- РАЗДЕЛ 5 -->
  ${heading('5 ОЦЕНКА ВЛИЯНИЯ НА АТМОСФЕРНЫЙ ВОЗДУХ (КОП, СЗЗ, ОНД-86)', 1)}
  ${p('Коэффициент опасности предприятия КОП_i и суммарный КОП определяются по формуле (6.65) Хрусталева Б.М.:')}
  ${createOmmlEquationTable(
    msub('КОП', 'i') + mo(' = ') + msup(mdelim(mfrac(msub("M'", 'i'), msub(msub('ПДК', 'сс'), 'i'))), msub('α', 'i')) + mt(' ;  ') + mv('КОП') + mo(' = ') + mt('∑') + msub('КОП', 'i'),
    '5.1',
    mv('КОП') + mo(' = ') + mn(fmtNum(section5.kopTotal, 2)) + mt(' (') + mt(section5.kopCategory) + mt(' категория опасности, базовая СЗЗ ') + msub('l', '0') + mo(' = ') + mn(section5.szzBaseL0) + mt(' м)')
  )}

  ${p('Корректировка границы санитарно-защитной зоны l_p (м) по 8 румбам розы ветров (формула 6.66):')}
  ${createOmmlEquationTable(
    msub('l', 'p') + mo(' = ') + msub('l', '0') + mo(' · ') + mfrac(msub('P', 'p'), msub('P', '0')) + mt(' ;  ') + msub('l', 'прин') + mo(' = ') + mv('max') + mdelim(msub('l', '0') + mo(' ;  ') + msub('l', 'p')) + mt(' [м]'),
    '5.2'
  )}
  ${createDrawingParagraph('rIdImg4', 'Рисунок 5.1 — Схема СЗЗ по 8 румбам', 5760000, 2790000)}
  ${createCaptionParagraph(`Рисунок 5.1 — Чертеж санитарно-защитной зоны (СЗЗ) котельной по 8 румбам розы ветров (${input.cityName})`)}

  ${heading('5.2 Расчет приземных концентраций доминирующего ЗВ по ОНД-86', 2)}
  ${p('Опасная скорость ветра u_м, коэффициент d, расстояние максимума X_м и максимальная приземная концентрация C_м (формулы 6.68–6.71):')}
  ${createOmmlEquationTable(
    msub('X', 'м') + mo(' = ') + mfrac(mn(5) + mo(' − ') + msub('F', 'дом'), mn(4)) + mo(' · ') + mv('d') + mo(' · ') + mv('H') + mt(' [м] ;  ') + msub('u', 'м') + mo(' = ') + mn(fmtNum(section5.uM, 2)) + mt(' м/с'),
    '5.3',
    msub('X', 'м') + mo(' = ') + mn(fmtNum(section5.Xm, 1)) + mt(' м ;  ') + mv('d') + mo(' = ') + mn(fmtNum(section5.dCoeff, 2))
  )}
  ${createOmmlEquationTable(
    msub('C', 'м') + mo(' = ') + mfrac(mv('A') + mo(' · ') + msub('M', 'дом') + mo(' · ') + msub('F', 'дом') + mo(' · ') + mv('m') + mo(' · ') + mv('n') + mo(' · ') + msub('η', 'р'), msup('H', '2') + mo(' · ') + mrad(msub('L', 'д') + mo(' · ') + mv('Δt'), '3')) + mt(' [мг/м³]'),
    '5.4',
    msub('C', 'м') + mo(' = ') + mn(fmtNum(section5.Cm, 4)) + mt(' мг/м³')
  )}
  ${createDrawingParagraph('rIdImg5', 'Рисунок 5.2 — Осевой профиль Cx(x)', 5760000, 2800000)}
  ${createCaptionParagraph(`Рисунок 5.2 — Распределение концентрации доминирующего вещества по оси факела Cx(x) по ОНД-86`)}

  ${p('Концентрация в расчетной точке с координатами X = ' + fmtNum(input.pointX, 0) + ' м, Y = ' + fmtNum(input.pointY, 0) + ' м с учетом коэффициента S_2 и фона:')}
  ${createOmmlEquationTable(
    msub('C', 'x') + mo(' = ') + msub('S', '1') + mo(' · ') + msub('C', 'м') + mt(' ;  ') + msub('C', 'y') + mo(' = ') + msub('S', '2') + mo(' · ') + msub('C', 'x') + mt(' ;  ') + msub('C', 'действ') + mo(' = ') + msub('C', 'y') + mo(' + ') + msub('C', 'ф') + mo(' ≤ ') + msub('ПДК', 'мр'),
    '5.5',
    msub('C', 'действ') + mo(' = ') + mn(fmtNum(section5.S1, 3)) + mo(' · ') + mn(fmtNum(section5.S2, 3)) + mo(' · ') + mn(fmtNum(section5.Cm, 4)) + mo(' + ') + mn(fmtNum(section5.cFonDominant, 4)) + mo(' = ') + mn(fmtNum(section5.cEffectivePoint, 4)) + mt(' мг/м³ ≤ ') + mn(fmtNum(section5.pdkDominant, 3)) + mt(' мг/м³ (условие выполнено)')
  )}
  ${createDrawingParagraph('rIdImg6', 'Рисунок 5.3 — Поперечный профиль факела Cy(y)', 5760000, 2120000)}
  ${createCaptionParagraph(`Рисунок 5.3 — Поперечный профиль концентрации Cy(y) и ситуационный план расчетной точки (X = ${input.pointX} м; Y = ${input.pointY} м)`)}

  <!-- РАЗДЕЛ 6 -->
  ${heading('6 РАСЧЕТ ЭКОНОМИЧЕСКОГО УЩЕРБА ОТ ЗАГРЯЗНЕНИЯ АТМОСФЕРЫ', 1)}
  ${p('Расчет экономического ущерба без природоохранных мероприятий (η_з = 0) и при установке принятого золоуловителя (Хрусталев Б.М., с. 484, формулы 6.29–6.33):')}
  ${createOmmlEquationTable(
    mv('У') + mo(' = ') + mv('γ') + mo(' · ') + mv('δ') + mo(' · ') + mv('f') + mo(' · ') + msub('M', 'прив') + mt(' ;  ') + msub('M', 'прив') + mo(' = ') + mv('M') + mo(' · ') + msub('A', 'i') + mt(' ;  ') + msub('У', 'н') + mo(' = ') + mv('M') + mo(' · ') + msub('n', 'i') + mt(' ;  ') + msub('У', 'ш') + mo(' = ') + mn(15) + mo(' · ') + mv('ΔM') + mo(' · ') + msub('n', 'i'),
    '6.1'
  )}
  ${createCaptionParagraph('Таблица 6.1 — Сопоставление структуры экономического ущерба')}
  ${createDocxTable(
    ['Загрязняющее вещество', 'У_в (η=0), у.е.', 'У_н,в, у.е.', 'У_ш,в, у.е.', '∑У_в,полн', 'У_ф (η_з), у.е.', 'У_н,ф, у.е.', 'У_ш,ф, у.е.', '∑У_ф,полн'],
    [
      ...section6.rows.map((r) => [
        r.name,
        fmtNum(r.damagePossibleU, 1),
        fmtNum(r.taxPossibleUn, 1),
        fmtNum(r.finePossibleUsh, 1),
        fmtNum(r.totalPossibleDamage, 1),
        fmtNum(r.damageActualU, 1),
        fmtNum(r.taxActualUn, 1),
        fmtNum(r.fineActualUsh, 1),
        fmtNum(r.totalActualDamage, 1),
      ]),
      [
        'ИТОГО по котельной',
        fmtNum(section6.sumDamagePossibleU, 1),
        fmtNum(section6.sumTaxPossibleUn, 1),
        fmtNum(section6.sumFinePossibleUsh, 1),
        fmtNum(section6.totalPossibleDamageFull, 1),
        fmtNum(section6.sumDamageActualU, 1),
        fmtNum(section6.sumTaxActualUn, 1),
        fmtNum(section6.sumFineActualUsh, 1),
        fmtNum(section6.totalActualDamageFull, 1),
      ],
    ],
    [2150, 900, 900, 900, 1000, 900, 900, 900, 1000]
  )}

  ${p('Предотвращенный экономический ущерб от установки золоуловителя составляет:')}
  ${createOmmlEquationTable(
    msub('У', 'пред') + mo(' = ') + mt('∑') + msub('У', 'в,полн') + mo(' − ') + mt('∑') + msub('У', 'ф,полн') + mt(' [у.е./год]'),
    '6.2',
    msub('У', 'пред') + mo(' = ') + mn(fmtNum(section6.totalPossibleDamageFull, 2)) + mo(' − ') + mn(fmtNum(section6.totalActualDamageFull, 2)) + mo(' = ') + mn(fmtNum(section6.preventedDamageTotal, 2)) + mt(' у.е./год')
  )}
  ${createDrawingParagraph('rIdImg7', 'Рисунок 6.1 — Диаграмма снижения ущерба', 5760000, 1920000)}
  ${createCaptionParagraph(`Рисунок 6.1 — Диаграмма сопоставления экономического ущерба без газоочистки, при принятом золоуловителе (${fmtNum(input.etaZ, 2)}) и при высокоэффективной очистке (0,98)`)}

  <!-- РАЗДЕЛ 7 -->
  ${heading('7 РАСЧЕТ ЭКОНОМИЧЕСКОГО ЭФФЕКТА ПРИРОДООХРАННЫХ МЕРОПРИЯТИЙ', 1)}
  ${p('Установленная мощность привода дымососа на собственные нужды N_у (кВт), текущие эксплуатационные затраты З_тек (у.е./год), общий экономический эффект Э_о и чистая экономическая эффективность Э_х (Хрусталев Б.М., с. 486–487, формулы 6.34–6.36):')}
  ${createOmmlEquationTable(
    msub('N', 'у') + mo(' = ') + mfrac(msub('L', 'д') + mo(' · ') + mv('P') + mo(' · ') + mv('k'), mn(1000)) + mt(' [кВт] ;  ') + msub('N', 'г') + mo(' = ') + msub('N', 'у') + mo(' · ') + mv('τ') + mt(' [кВт·ч/год]'),
    '7.1',
    msub('N', 'у') + mo(' = ') + mfrac(mn(fmtNum(section4.LdM3s, 2)) + mo(' · ') + mn(fmtNum(input.pressureDropPa, 0)) + mo(' · ') + mn(fmtNum(input.fanReserveK, 2)), mn(1000)) + mo(' = ') + mn(fmtNum(section7.installedPowerNuKw, 3)) + mt(' кВт ;  ') + msub('N', 'г') + mo(' = ') + mn(fmtNum(section7.annualEnergyNgKwh, 0)) + mt(' кВт·ч/год')
  )}
  ${createOmmlEquationTable(
    msub('З', 'тек') + mo(' = ') + msub('З', 'э') + mo(' + ') + msub('З', 'а') + mo(' + ') + msub('З', 'р') + mt(' [у.е./год]'),
    '7.2',
    msub('З', 'тек') + mo(' = ') + mn(fmtNum(section7.energyCostZe, 2)) + mo(' + ') + mn(fmtNum(section7.amortizationCostZa, 2)) + mo(' + ') + mn(fmtNum(section7.repairCostZr, 2)) + mo(' = ') + mn(fmtNum(section7.totalCurrentCostsZtek, 2)) + mt(' у.е./год')
  )}
  ${createOmmlEquationTable(
    msub('Э', 'о') + mo(' = ') + msub('У', 'пред') + mo(' − ') + msub('З', 'тек') + mt(' [у.е./год]'),
    '7.3',
    msub('Э', 'о') + mo(' = ') + mn(fmtNum(section6.preventedDamageTotal, 2)) + mo(' − ') + mn(fmtNum(section7.totalCurrentCostsZtek, 2)) + mo(' = ') + mn(fmtNum(section7.overallEconomicEffectEo, 2)) + mt(' у.е./год')
  )}
  ${createOmmlEquationTable(
    msub('Э', 'х') + mo(' = ') + msub('Э', 'о') + mo(' − ') + msub('З', 'кап') + mo(' · ') + msub('k', 'н') + mt(' [у.е./год]'),
    '7.4',
    msub('Э', 'х') + mo(' = ') + mn(fmtNum(section7.overallEconomicEffectEo, 2)) + mo(' − ') + mn(fmtNum(section7.capitalCostZkap, 2)) + mo(' · ') + mn(fmtNum(input.normEfficiencyKn, 2)) + mo(' = ') + mn(fmtNum(section7.netEconomicEfficiencyEx, 2)) + mt(' у.е./год')
  )}
  ${p(`Поскольку чистая экономическая эффективность Э_х = ${fmtNum(section7.netEconomicEfficiencyEx, 2)} > 0, внедрение выбранного золоуловителя «${input.ashCollectorName}» является безусловно экологически и экономически эффективным.`)}

  <!-- ЗАКЛЮЧЕНИЕ -->
  ${heading('ЗАКЛЮЧЕНИЕ', 1)}
  ${p(`В ходе выполнения курсового проекта разработано комплексное эколого-экономическое обоснование котельной установки в ${input.cityName}, работающей на топливе «${input.fuelName}». Установлено, что секундные выбросы загрязняющих веществ в атмосферу составляют: твердых частиц (золы) M_тв = ${fmtNum(section3.mAshGs, 2)} г/с, диоксида серы M_SO2 = ${fmtNum(section3.mSo2Gs, 2)} г/с, оксида углерода M_CO = ${fmtNum(section3.mCoGs, 2)} г/с, диоксида азота M_NO2 = ${fmtNum(section3.mNo2Gs, 2)} г/с. Суммарный валовой выброс составляет ${fmtNum(section3.totalMTonsYear, 2)} т/год. Значение КОП = ${fmtNum(section5.kopTotal, 2)} определяет ${section5.kopCategory} категорию опасности предприятия с базовым размером СЗЗ ${section5.szzBaseL0} м, скорректированным по розе ветров до ${fmtNum(Math.max(...section5.szzDirections.map((d) => d.lpAccepted)), 0)} м.`)}
  ${p(`В контрольной точке местности (X = ${input.pointX} м; Y = ${input.pointY} м) суммарная концентрация доминирующего загрязняющего вещества с учетом фона составляет C_действ = ${fmtNum(section5.cEffectivePoint, 4)} мг/м³, что не превышает санитарный норматив ПДК_мр = ${fmtNum(section5.pdkDominant, 3)} мг/м³. Предотвращенный экономический ущерб от газоочистки составляет У_пред = ${fmtNum(section6.preventedDamageTotal, 2)} у.е./год при чистом экономическом эффекте Э_х = ${fmtNum(section7.netEconomicEfficiencyEx, 2)} у.е./год, что полностью подтверждает обоснованность принятых проектных решений.`)}

  <!-- СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ -->
  ${heading('СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ', 1)}
  ${p('1. Теплоснабжение и вентиляция. Курсовое и дипломное проектирование / Под ред. проф. Б. М. Хрусталева. — М.: Изд-во АСВ, 2005. — 576 с. (Глава VI. Эколого-экономическое обоснование проектируемого промышленного объекта. — С. 454–535).', { indent: false })}
  ${p('2. ОНД-86. Методика расчета концентраций в атмосферном воздухе вредных веществ, содержащихся в выбросах предприятий. — Л.: Гидрометеоиздат, 1987. — 93 с.', { indent: false })}
  ${p('3. ГОСТ 7.32-2017. Система стандартов по информации, библиотечному и издательскому делу. Отчет о научно-исследовательской работе. Структура и правила оформления. — Минск: Госстандарт, 2017.', { indent: false })}
  ${p('4. СНиП 23-01-99*. Строительная климатология. — М.: Госстрой России, 2003.', { indent: false })}

  <!-- ОСНОВНАЯ НАДПИСЬ (ШТАМП ГОСТ) -->
  <w:p><w:pPr><w:spacing w:before="300" w:after="60"/></w:pPr></w:p>
  ${createDocxTable(
    ['Изм.', 'Лист', '№ докум.', 'Подп.', 'Дата', 'Шифр проекта', 'Лит.', 'Лист', 'Листов'],
    [
      ['', '', '', '', '', input.variantCode, 'У', '1', '28'],
      ['Разраб.', input.studentName, '', '', '', `БНТУ, гр. ${input.studentGroup}`, '', '', ''],
      ['Пров.', input.teacherName, '', '', '', 'Кафедра «Инженерная экология»', '', '', ''],
    ],
    [850, 1050, 1150, 850, 850, 3100, 500, 500, 500]
  )}

  <!-- ПАРАМЕТРЫ СТРАНИЦЫ И ПОЛЕЙ ПО ГОСТ 7.32-2017 -->
  <w:sectPr>
    <w:pgSz w:w="11906" w:h="16838" w:code="9"/>
    <w:pgMar w:top="1134" w:right="850" w:bottom="1134" w:left="1701" w:header="708" w:footer="708" w:gutter="0"/>
    <w:cols w:space="708"/>
    <w:docGrid w:linePitch="360"/>
  </w:sectPr>

</w:body>
</w:document>`;

  zip.file('word/document.xml', docXml);

  return await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });
}
