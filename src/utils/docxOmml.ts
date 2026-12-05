function escapeXml(str: string | number): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Одиночный текстовый элемент внутри Office Math (OMML)
 */
export function mText(text: string, italic = true): string {
  const nor = italic ? '' : '<m:rPr><m:nor/></m:rPr>';
  return `<m:r>${nor}<m:t xml:space="preserve">${escapeXml(text)}</m:t></m:r>`;
}

/**
 * Нижний индекс (subscript)
 */
export function mSub(base: string, sub: string, baseItalic = true, subItalic = true): string {
  return `<m:sSub><m:e>${mText(base, baseItalic)}</m:e><m:sub>${mText(sub, subItalic)}</m:sub></m:sSub>`;
}

/**
 * Верхний индекс (superscript)
 */
export function mSup(base: string, sup: string, baseItalic = true): string {
  return `<m:sSup><m:e>${mText(base, baseItalic)}</m:e><m:sup>${mText(sup, false)}</m:sup></m:sSup>`;
}

/**
 * Одновременно верхний и нижний индекс (например Q_н^p)
 */
export function mSubSup(
  base: string,
  sub: string,
  sup: string,
  baseItalic = true,
  subItalic = true
): string {
  return `<m:sSubSup><m:e>${mText(base, baseItalic)}</m:e><m:sub>${mText(sub, subItalic)}</m:sub><m:sup>${mText(sup, false)}</m:sup></m:sSubSup>`;
}

/**
 * Вертикальная двухэтажная дробь с горизонтальной чертой
 */
export function mFrac(numXml: string, denXml: string): string {
  return `<m:f><m:fPr><m:type m:val="bar"/></m:fPr><m:num>${numXml}</m:num><m:den>${denXml}</m:den></m:f>`;
}

/**
 * Радикал (квадратный или кубический корень)
 */
export function mRad(innerXml: string, deg?: string): string {
  if (deg) {
    return `<m:rad><m:deg>${mText(deg, false)}</m:deg><m:e>${innerXml}</m:e></m:rad>`;
  }
  return `<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/><m:e>${innerXml}</m:e></m:rad>`;
}

/**
 * Скобки вокруг выражения
 */
export function mDelim(innerXml: string, beg = '(', end = ')'): string {
  return `<m:d><m:dPr><m:begChr m:val="${beg}"/><m:endChr m:val="${end}"/></m:dPr><m:e>${innerXml}</m:e></m:d>`;
}

/**
 * Знак суммы с пределами
 */
export function mSum(fromStr: string, toStr: string, exprXml: string): string {
  return `<m:nary><m:naryPr><m:chr m:val="∑"/><m:limLoc m:val="undOvr"/></m:naryPr><m:sub>${mText(fromStr, false)}</m:sub><m:sup>${mText(toStr, false)}</m:sup><m:e>${exprXml}</m:e></m:nary>`;
}

/**
 * Формирование ГОСТ-блока уравнения в Word:
 * - Безободковая таблица шириной 9600 dxa (100% страницы А4 между полями)
 * - Слева в центре: формула в формате Word Equation (Office Math)
 * - Справа на полях: номер формулы (3.1) жирным шрифтом
 * - Если передана численная подстановка — строка 2 таблицы с уравнением подстановки
 */
export function createOmmlEquationTable(
  symbolicOmml: string,
  eqNo: string,
  substitutionOmml?: string
): string {
  const row1 = `
    <w:tr>
      <w:tc>
        <w:tcPr>
          <w:tcW w:w="8700" w:type="dxa"/>
          <w:vAlign w:val="center"/>
        </w:tcPr>
        <w:p>
          <w:pPr>
            <w:jc w:val="center"/>
            <w:spacing w:before="60" w:after="60"/>
          </w:pPr>
          <m:oMathPara>
            <m:oMath>
              ${symbolicOmml}
            </m:oMath>
          </m:oMathPara>
        </w:p>
      </w:tc>
      <w:tc>
        <w:tcPr>
          <w:tcW w:w="900" w:type="dxa"/>
          <w:vAlign w:val="center"/>
        </w:tcPr>
        <w:p>
          <w:pPr>
            <w:jc w:val="right"/>
            <w:spacing w:before="60" w:after="60"/>
          </w:pPr>
          <w:r>
            <w:rPr>
              <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>
              <w:b/>
              <w:sz w:val="24"/>
            </w:rPr>
            <w:t>(${escapeXml(eqNo)})</w:t>
          </w:r>
        </w:p>
      </w:tc>
    </w:tr>
  `;

  const row2 = substitutionOmml
    ? `
    <w:tr>
      <w:tc>
        <w:tcPr>
          <w:gridSpan w:val="2"/>
          <w:tcW w:w="9600" w:type="dxa"/>
          <w:vAlign w:val="center"/>
        </w:tcPr>
        <w:p>
          <w:pPr>
            <w:jc w:val="center"/>
            <w:spacing w:before="40" w:after="80"/>
          </w:pPr>
          <m:oMathPara>
            <m:oMath>
              ${substitutionOmml}
            </m:oMath>
          </m:oMathPara>
        </w:p>
      </w:tc>
    </w:tr>
  `
    : '';

  return `
  <w:tbl>
    <w:tblPr>
      <w:tblW w:w="9600" w:type="dxa"/>
      <w:jc w:val="center"/>
      <w:tblBorders>
        <w:top w:val="none"/>
        <w:left w:val="none"/>
        <w:bottom w:val="none"/>
        <w:right w:val="none"/>
        <w:insideH w:val="none"/>
        <w:insideV w:val="none"/>
      </w:tblBorders>
    </w:tblPr>
    ${row1}
    ${row2}
  </w:tbl>
  `;
}
