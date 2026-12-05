function escapeXml(str: string | number): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Математический оператор или пунктуация (=, +, −, ·, ;, :)
 */
export function mo(op: string): string {
  return `<m:r><m:t xml:space="preserve">${escapeXml(op)}</m:t></m:r>`;
}

/**
 * Число в математической формуле (прямой шрифт в Cambria Math)
 */
export function mn(num: string | number): string {
  return `<m:r><m:t xml:space="preserve">${escapeXml(String(num))}</m:t></m:r>`;
}

/**
 * Переменная в математической формуле (курсив по умолчанию)
 */
export function mv(name: string, italic = true): string {
  const nor = italic ? '' : '<m:rPr><m:nor/></m:rPr>';
  return `<m:r>${nor}<m:t xml:space="preserve">${escapeXml(name)}</m:t></m:r>`;
}

/**
 * Текстовая вставка в формулу (например [г/с], [т/год], или пояснительное слово)
 */
export function mt(text: string): string {
  return `<m:r><m:rPr><m:nor/></m:rPr><m:t xml:space="preserve">${escapeXml(text)}</m:t></m:r>`;
}

/**
 * Нижний индекс (subscript): base_sub
 */
export function msub(base: string, sub: string, subItalic = true): string {
  const baseXml = base.startsWith('<m:') ? base : mv(base);
  const subXml = sub.startsWith('<m:') ? sub : mv(sub, subItalic);
  return `<m:sSub><m:e>${baseXml}</m:e><m:sub>${subXml}</m:sub></m:sSub>`;
}

/**
 * Верхний индекс (superscript): base^sup
 */
export function msup(base: string, sup: string, supItalic = false): string {
  const baseXml = base.startsWith('<m:') ? base : (isNaN(Number(base)) ? mv(base) : mn(base));
  const supXml = sup.startsWith('<m:') ? sup : (isNaN(Number(sup)) ? mv(sup, supItalic) : mn(sup));
  return `<m:sSup><m:e>${baseXml}</m:e><m:sup>${supXml}</m:sup></m:sSup>`;
}

/**
 * Одновременно верхний и нижний индекс: base_sub^sup
 */
export function msubsup(base: string, sub: string, sup: string): string {
  const baseXml = base.startsWith('<m:') ? base : mv(base);
  const subXml = sub.startsWith('<m:') ? sub : mv(sub);
  const supXml = sup.startsWith('<m:') ? sup : (isNaN(Number(sup)) ? mv(sup, false) : mn(sup));
  return `<m:sSubSup><m:e>${baseXml}</m:e><m:sub>${subXml}</m:sub><m:sup>${supXml}</m:sup></m:sSubSup>`;
}

/**
 * Двухэтажная вертикальная дробь с горизонтальной чертой: num / den
 */
export function mfrac(numXml: string, denXml: string): string {
  return `<m:f><m:fPr><m:type m:val="bar"/></m:fPr><m:num>${numXml}</m:num><m:den>${denXml}</m:den></m:f>`;
}

/**
 * Радикал (квадратный или n-й степени с горизонтальной чертой над выражением)
 */
export function mrad(innerXml: string, deg?: string): string {
  if (deg) {
    return `<m:rad><m:deg>${mn(deg)}</m:deg><m:e>${innerXml}</m:e></m:rad>`;
  }
  return `<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/><m:e>${innerXml}</m:e></m:rad>`;
}

/**
 * Круглые скобки вокруг выражения: ( ... )
 */
export function mdelim(innerXml: string, beg = '(', end = ')'): string {
  return `<m:d><m:dPr><m:begChr m:val="${beg}"/><m:endChr m:val="${end}"/></m:dPr><m:e>${innerXml}</m:e></m:d>`;
}

/**
 * Знак суммы с пределами: ∑_{from}^{to} expr
 */
export function msum(fromStr: string, toStr: string, exprXml: string): string {
  return `<m:nary><m:naryPr><m:chr m:val="∑"/><m:limLoc m:val="undOvr"/></m:naryPr><m:sub>${mn(fromStr)}</m:sub><m:sup>${mn(toStr)}</m:sup><m:e>${exprXml}</m:e></m:nary>`;
}

/**
 * Создание ГОСТ таблицы для математического уравнения:
 * Ширина таблицы: ровно 9350 dxa (100% рабочего поля между полями 30 мм слева и 15 мм справа).
 * Ячейка 1 (8450 dxa): центрированное уравнение Word Equation (<m:oMath>).
 * Ячейка 2 (900 dxa): номер формулы (3.1) прижат к правому краю страницы.
 * Обязательный tblGrid с gridCol для строгой валидации OpenXML ECMA-376.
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
          <w:tcW w:w="8450" w:type="dxa"/>
          <w:vAlign w:val="center"/>
        </w:tcPr>
        <w:p>
          <w:pPr>
            <w:spacing w:line="280" w:lineRule="auto" w:before="60" w:after="60"/>
            <w:jc w:val="center"/>
          </w:pPr>
          <m:oMath>
            ${symbolicOmml}
          </m:oMath>
        </w:p>
      </w:tc>
      <w:tc>
        <w:tcPr>
          <w:tcW w:w="900" w:type="dxa"/>
          <w:vAlign w:val="center"/>
        </w:tcPr>
        <w:p>
          <w:pPr>
            <w:spacing w:line="280" w:lineRule="auto" w:before="60" w:after="60"/>
            <w:jc w:val="right"/>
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
          <w:tcW w:w="9350" w:type="dxa"/>
          <w:gridSpan w:val="2"/>
          <w:vAlign w:val="center"/>
        </w:tcPr>
        <w:p>
          <w:pPr>
            <w:spacing w:line="280" w:lineRule="auto" w:before="40" w:after="80"/>
            <w:jc w:val="center"/>
          </w:pPr>
          <m:oMath>
            ${substitutionOmml}
          </m:oMath>
        </w:p>
      </w:tc>
    </w:tr>
  `
    : '';

  return `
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
      <w:gridCol w:w="8450"/>
      <w:gridCol w:w="900"/>
    </w:tblGrid>
    ${row1}
    ${row2}
  </w:tbl>
  `;
}
