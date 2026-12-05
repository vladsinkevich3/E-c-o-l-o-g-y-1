import { CourseworkCalculationResult, fmtNum } from './calculations';
import { NO2_CURVES } from '../data/referenceData';

/**
 * Вспомогательная функция растровой отрисовки SVG в PNG буфер (Uint8Array)
 * для внедрения в Word (.docx) архив как media/imageN.png
 */
export async function renderSvgToPngBuffer(
  svgXml: string,
  width: number,
  height: number
): Promise<Uint8Array> {
  return new Promise((resolve) => {
    try {
      if (typeof window === 'undefined' || typeof document === 'undefined') {
        resolve(new Uint8Array(0));
        return;
      }

      const img = new Image();
      const svgClean = svgXml.replace(/\r?\n/g, ' ').trim();
      const blob = new Blob([svgClean], { type: 'image/svg+xml;charset=utf-8' });
      const dataUrl = URL.createObjectURL(blob);

      const timeout = setTimeout(() => {
        URL.revokeObjectURL(dataUrl);
        resolve(new Uint8Array(0));
      }, 3500);

      img.onload = () => {
        clearTimeout(timeout);
        try {
          const canvas = document.createElement('canvas');
          const scale = 2;
          canvas.width = width * scale;
          canvas.height = height * scale;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            URL.revokeObjectURL(dataUrl);
            resolve(new Uint8Array(0));
            return;
          }
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(dataUrl);

          canvas.toBlob((pngBlob) => {
            if (!pngBlob) {
              resolve(new Uint8Array(0));
              return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
              const buffer = reader.result as ArrayBuffer;
              resolve(new Uint8Array(buffer));
            };
            reader.onerror = () => resolve(new Uint8Array(0));
            reader.readAsArrayBuffer(pngBlob);
          }, 'image/png');
        } catch (err) {
          console.error('Canvas rasterization error', err);
          URL.revokeObjectURL(dataUrl);
          resolve(new Uint8Array(0));
        }
      };

      img.onerror = (err) => {
        clearTimeout(timeout);
        console.error('Image load error for SVG', err);
        URL.revokeObjectURL(dataUrl);
        resolve(new Uint8Array(0));
      };

      img.src = dataUrl;
    } catch (e) {
      console.error('renderSvgToPngBuffer error', e);
      resolve(new Uint8Array(0));
    }
  });
}

/**
 * 1. Рисунок 2.1 — Чертеж климатической розы ветров (SVG)
 */
export function getWindRoseSvgString(result: CourseworkCalculationResult): string {
  const { input, section5 } = result;
  const w = 680;
  const h = 320;
  const cx = 185;
  const cy = 158;
  const maxR = 108;
  const maxPp = Math.max(20, ...section5.szzDirections.map((d) => d.Pp));

  const polar = (angleDeg: number, r: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  const windPoly = section5.szzDirections
    .map((d) => {
      const pt = polar(d.angleDeg, (d.Pp / maxPp) * maxR);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const meanR = (12.5 / maxPp) * maxR;

  const circles = [0.25, 0.5, 0.75, 1]
    .map(
      (frac) => `
    <circle cx="${cx}" cy="${cy}" r="${(maxR * frac).toFixed(1)}" fill="none" stroke="#cbd5e1" stroke-width="0.9" stroke-dasharray="3 2" />
    <text x="${cx + 3}" y="${(cy - maxR * frac + 10).toFixed(1)}" fill="#64748b" font-family="'Times New Roman', Arial, sans-serif" font-size="9" font-mono="true">${Math.round(maxPp * frac)}%</text>
  `
    )
    .join('');

  const rays = section5.szzDirections
    .map((d) => {
      const outer = polar(d.angleDeg, maxR);
      const lbl = polar(d.angleDeg, maxR + 18);
      return `
      <line x1="${cx}" y1="${cy}" x2="${outer.x.toFixed(1)}" y2="${outer.y.toFixed(1)}" stroke="#94a3b8" stroke-width="1" />
      <text x="${lbl.x.toFixed(1)}" y="${(lbl.y + 4).toFixed(1)}" text-anchor="middle" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="11" font-weight="bold">${d.label}</text>
    `;
    })
    .join('');

  const vertices = section5.szzDirections
    .map((d) => {
      const pt = polar(d.angleDeg, (d.Pp / maxPp) * maxR);
      return `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="3.5" fill="#0284c7" stroke="#ffffff" stroke-width="1.2" />`;
    })
    .join('');

  const tableRows = section5.szzDirections
    .map((d, idx) => {
      const rowY = 58 + idx * 22;
      return `
      ${idx > 0 ? `<line x1="0" y1="${rowY}" x2="290" y2="${rowY}" stroke="#cbd5e1" stroke-width="0.7" />` : ''}
      <text x="10" y="${rowY + 15}" fill="#1e293b" font-family="'Times New Roman', Arial, sans-serif" font-size="10">${d.label} (${d.fullName})</text>
      <text x="170" y="${rowY + 15}" text-anchor="middle" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="10" font-weight="bold">${fmtNum(d.Pp, 1)}</text>
      <text x="250" y="${rowY + 15}" text-anchor="middle" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="10">${fmtNum(d.Pp / 12.5, 2)}</text>
    `;
    })
    .join('');

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect x="2" y="2" width="${w - 4}" height="${h - 4}" fill="#ffffff" stroke="#0f172a" stroke-width="1.5" />
  ${circles}
  <circle cx="${cx}" cy="${cy}" r="${meanR.toFixed(1)}" fill="none" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4 3" />
  ${rays}
  <polygon points="${windPoly}" fill="rgba(2, 132, 199, 0.18)" stroke="#0284c7" stroke-width="2.2" />
  ${vertices}
  <g transform="translate(360, 24)">
    <text x="0" y="12" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="11" font-weight="bold">Экспликация розы ветров (${input.cityName})</text>
    <text x="0" y="27" fill="#475569" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">A = ${input.A}; t_в = +${fmtNum(input.tAir, 1)} °C; η_р = ${fmtNum(input.etaRelief, 2)}</text>
    <rect x="0" y="36" width="290" height="200" fill="#ffffff" stroke="#334155" stroke-width="1" />
    <line x1="0" y1="58" x2="290" y2="58" stroke="#334155" stroke-width="1" />
    <line x1="130" y1="36" x2="130" y2="236" stroke="#334155" stroke-width="0.8" />
    <line x1="210" y1="36" x2="210" y2="236" stroke="#334155" stroke-width="0.8" />
    <text x="65" y="51" text-anchor="middle" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="10" font-weight="bold">Румб</text>
    <text x="170" y="51" text-anchor="middle" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="10" font-weight="bold">P_p, %</text>
    <text x="250" y="51" text-anchor="middle" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="10" font-weight="bold">P_p / P_0</text>
    ${tableRows}
    <line x1="4" y1="250" x2="26" y2="250" stroke="#0284c7" stroke-width="2.2" />
    <text x="32" y="253" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">Повторяемость P_p (%)</text>
    <line x1="170" y1="250" x2="192" y2="250" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4 3" />
    <text x="198" y="253" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">P_0 = 12,5%</text>
  </g>
</svg>`.trim();
}

/**
 * 2. Рисунок 3.1 — Технологическая схема котельной, золоуловителя и трубы (SVG)
 */
export function getTechSchemeSvgString(result: CourseworkCalculationResult): string {
  const { input, section3, section4 } = result;
  const w = 740;
  const h = 290;

  const groundHashes = Array.from({ length: 29 })
    .map((_, i) => `<line x1="${35 + i * 24}" y1="234" x2="${27 + i * 24}" y2="244" stroke="#475569" stroke-width="1" />`)
    .join('');

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <marker id="arrow-tech" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f172a" />
    </marker>
  </defs>
  <rect x="2" y="2" width="${w - 4}" height="${h - 4}" fill="#ffffff" stroke="#0f172a" stroke-width="1.5" />
  <line x1="25" y1="234" x2="${w - 25}" y2="234" stroke="#0f172a" stroke-width="1.8" />
  ${groundHashes}
  <text x="32" y="258" fill="#64748b" font-family="'Times New Roman', Arial, sans-serif" font-size="10">Ур. земли 0,000</text>

  <!-- Топливо и воздух -->
  <line x1="25" y1="145" x2="90" y2="145" stroke="#0f172a" stroke-width="1.8" marker-end="url(#arrow-tech)" />
  <text x="28" y="136" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="10" font-weight="bold">Топливо (${input.fuelMark})</text>
  <text x="28" y="160" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">B_с = ${fmtNum(section3.BsGs, 2)} г/с</text>
  <text x="28" y="174" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">B_т = ${fmtNum(input.BtYearTons, 0)} т/год</text>

  <line x1="25" y1="202" x2="90" y2="202" stroke="#0284c7" stroke-width="1.5" marker-end="url(#arrow-tech)" />
  <text x="28" y="195" fill="#0369a1" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">Воздух α = ${fmtNum(input.alphaAir, 2)}</text>

  <!-- Котел -->
  <rect x="94" y="102" width="128" height="132" fill="#f8fafc" stroke="#0f172a" stroke-width="1.8" />
  <line x1="94" y1="188" x2="222" y2="188" stroke="#475569" stroke-width="1.2" stroke-dasharray="4 2" />
  <path d="M 144 182 C 142 162, 156 154, 159 142 C 164 154, 176 162, 172 182 Z" fill="rgba(217, 119, 6, 0.22)" stroke="#d97706" stroke-width="1.4" />
  <text x="158" y="118" text-anchor="middle" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="11" font-weight="bold">КОТЕЛ (ТОПКА)</text>
  <text x="158" y="133" text-anchor="middle" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">Q_p = ${fmtNum(section3.QpMw, 2)} МВт</text>
  <text x="158" y="205" text-anchor="middle" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">f = ${fmtNum(input.fAsh, 4)}; q_3 = ${fmtNum(input.q3, 2)}%</text>
  <text x="158" y="219" text-anchor="middle" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">q_4 = ${fmtNum(input.q4, 1)}%; A^p = ${fmtNum(input.Ap, 1)}%</text>

  <!-- Газоход до золоуловителя -->
  <line x1="222" y1="142" x2="300" y2="142" stroke="#0f172a" stroke-width="2" marker-end="url(#arrow-tech)" />
  <text x="261" y="120" text-anchor="middle" fill="#475569" font-family="'Times New Roman', Arial, sans-serif" font-size="9">До очистки:</text>
  <text x="261" y="133" text-anchor="middle" fill="#b45309" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5" font-weight="bold">M_тв,0 = ${fmtNum(section3.mAshUnpurifiedGs, 2)} г/с</text>

  <!-- Золоуловитель -->
  <rect x="304" y="108" width="94" height="74" fill="#f0f9ff" stroke="#0f172a" stroke-width="1.8" />
  <polygon points="304,182 398,182 364,218 336,218" fill="#e0f2fe" stroke="#0f172a" stroke-width="1.6" />
  <line x1="350" y1="218" x2="350" y2="232" stroke="#0f172a" stroke-width="1.4" marker-end="url(#arrow-tech)" />
  <text x="351" y="126" text-anchor="middle" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="10.5" font-weight="bold">ЗОЛОУЛОВИТЕЛЬ</text>
  <text x="351" y="142" text-anchor="middle" fill="#0369a1" font-family="'Times New Roman', Arial, sans-serif" font-size="10" font-weight="bold">η_з = ${fmtNum(input.etaZ, 2)}</text>
  <text x="351" y="157" text-anchor="middle" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9">ΔP = ${fmtNum(input.pressureDropPa, 0)} Па</text>
  <text x="351" y="171" text-anchor="middle" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9">η''_SO2 = ${fmtNum(input.etaSO2Secondary, 2)}</text>
  <text x="351" y="248" text-anchor="middle" fill="#475569" font-family="'Times New Roman', Arial, sans-serif" font-size="9">Уловленная зола</text>

  <!-- Газоход к дымососу -->
  <line x1="398" y1="145" x2="456" y2="145" stroke="#0f172a" stroke-width="2" marker-end="url(#arrow-tech)" />

  <!-- Дымосос -->
  <circle cx="480" cy="145" r="22" fill="#f8fafc" stroke="#0f172a" stroke-width="1.8" />
  <circle cx="480" cy="145" r="7" fill="none" stroke="#0f172a" stroke-width="1.2" />
  <text x="480" y="182" text-anchor="middle" fill="#1e293b" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5" font-weight="bold">Дымосос</text>
  <text x="480" y="195" text-anchor="middle" fill="#475569" font-family="'Times New Roman', Arial, sans-serif" font-size="9">L_д = ${fmtNum(section4.LdM3s, 2)} м³/с</text>

  <!-- Газоход в трубу -->
  <line x1="502" y1="145" x2="560" y2="145" stroke="#0f172a" stroke-width="2" marker-end="url(#arrow-tech)" />

  <!-- Дымовая труба -->
  <polygon points="558,234 600,234 588,48 568,48" fill="#f1f5f9" stroke="#0f172a" stroke-width="1.8" />
  <line x1="614" y1="48" x2="614" y2="234" stroke="#475569" stroke-width="1.2" />
  <line x1="608" y1="48" x2="620" y2="48" stroke="#475569" stroke-width="1.2" />
  <line x1="608" y1="234" x2="620" y2="234" stroke="#475569" stroke-width="1.2" />
  <text x="626" y="145" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="11" font-weight="bold">H = ${fmtNum(input.H, 1)} м</text>
  <text x="626" y="160" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">D = ${fmtNum(section4.D, 2)} м</text>
  <text x="626" y="174" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">w_0 = ${fmtNum(input.w0, 1)} м/с</text>
  <text x="626" y="188" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">t_д = ${fmtNum(input.tGas, 0)} °C</text>

  <!-- Факел -->
  <path d="M 578 46 C 588 24, 628 18, 715 16 C 655 30, 610 38, 578 46 Z" fill="rgba(2, 132, 199, 0.16)" stroke="#0284c7" stroke-width="1.4" />

  <!-- Спецификация выбросов -->
  <rect x="400" y="14" width="155" height="82" fill="#ffffff" stroke="#334155" stroke-width="1" />
  <text x="408" y="28" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="10" font-weight="bold">Выброс в атмосферу (г/с):</text>
  <text x="408" y="43" fill="#1e293b" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">• Зола M_тв = ${fmtNum(section3.mAshGs, 2)}</text>
  <text x="408" y="56" fill="#1e293b" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">• SO₂  M_SO2 = ${fmtNum(section3.mSo2Gs, 2)}</text>
  <text x="408" y="69" fill="#1e293b" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">• CO   M_CO = ${fmtNum(section3.mCoGs, 2)}</text>
  <text x="408" y="82" fill="#1e293b" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">• NO₂  M_NO2 = ${fmtNum(section3.mNo2Gs, 2)}</text>
</svg>`.trim();
}

/**
 * 3. Рисунок 3.2 — График рис. 6.2 Хрусталева Б.М. K_NO2(Q_p) (SVG)
 */
export function getKno2GraphSvgString(result: CourseworkCalculationResult): string {
  const { input, section3 } = result;
  const no2W = 660;
  const no2H = 270;
  const pad = { top: 22, right: 30, bottom: 44, left: 56 };
  const plotW = no2W - pad.left - pad.right;
  const plotH = no2H - pad.top - pad.bottom;

  const logMin = Math.log10(0.5);
  const logMax = Math.log10(100);
  const kMin = 0;
  const kMax = 0.42;

  const mapQToX = (qMw: number) => {
    const clamped = Math.max(0.5, Math.min(100, qMw));
    return pad.left + ((Math.log10(clamped) - logMin) / (logMax - logMin)) * plotW;
  };
  const mapKToY = (k: number) => {
    const clamped = Math.max(kMin, Math.min(kMax, k));
    return pad.top + plotH - ((clamped - kMin) / (kMax - kMin)) * plotH;
  };

  const opX = mapQToX(section3.QpMw);
  const opY = mapKToY(section3.effectiveKno2);
  const logTicks = [0.5, 1, 2, 5, 10, 20, 50, 100];
  const kTicks = [0, 0.1, 0.2, 0.3, 0.4];

  const hLines = kTicks
    .map((kt) => {
      const y = mapKToY(kt);
      return `
      <line x1="${pad.left}" y1="${y}" x2="${no2W - pad.right}" y2="${y}" stroke="#cbd5e1" stroke-dasharray="3 3" />
      <text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="10">${fmtNum(kt, 1)}</text>
    `;
    })
    .join('');

  const vLines = logTicks
    .map((qt) => {
      const x = mapQToX(qt);
      return `
      <line x1="${x}" y1="${pad.top}" x2="${x}" y2="${no2H - pad.bottom}" stroke="#cbd5e1" stroke-dasharray="3 3" />
      <text x="${x}" y="${no2H - pad.bottom + 16}" text-anchor="middle" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="10">${qt}</text>
    `;
    })
    .join('');

  const curvesSvg = ([1, 2, 3, 4] as const)
    .map((grp) => {
      const curve = NO2_CURVES[grp];
      const isActive = grp === input.no2CurveGroup;
      const dPath = curve.points
        .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${mapQToX(pt.qMw).toFixed(1)} ${mapKToY(pt.kNo2).toFixed(1)}`)
        .join(' ');
      const lastPt = curve.points[curve.points.length - 1];
      return `
      <path d="${dPath}" fill="none" stroke="${curve.color}" stroke-width="${isActive ? '2.5' : '1.3'}" opacity="${isActive ? '1' : '0.45'}" />
      <text x="${(mapQToX(lastPt.qMw) - 4).toFixed(1)}" y="${(mapKToY(lastPt.kNo2) - 4).toFixed(1)}" text-anchor="end" fill="${curve.color}" font-family="'Times New Roman', Arial, sans-serif" font-size="10" font-weight="bold">Кривая ${grp}</text>
    `;
    })
    .join('');

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${no2W}" height="${no2H}" viewBox="0 0 ${no2W} ${no2H}">
  <rect x="2" y="2" width="${no2W - 4}" height="${no2H - 4}" fill="#ffffff" stroke="#0f172a" stroke-width="1.5" />
  ${hLines}
  ${vLines}
  <line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${no2H - pad.bottom}" stroke="#0f172a" stroke-width="1.3" />
  <line x1="${pad.left}" y1="${no2H - pad.bottom}" x2="${no2W - pad.right}" y2="${no2H - pad.bottom}" stroke="#0f172a" stroke-width="1.3" />
  <text x="${pad.left + plotW / 2}" y="${no2H - 8}" text-anchor="middle" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="11" font-weight="bold">Тепловая мощность топки Q_p, МВт (логарифмическая шкала)</text>
  <text x="16" y="${pad.top + plotH / 2}" text-anchor="middle" transform="rotate(-90 16 ${pad.top + plotH / 2})" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="11" font-weight="bold">K_NO2, кг/ГДж</text>
  ${curvesSvg}
  <!-- Рабочая точка -->
  <line x1="${opX.toFixed(1)}" y1="${opY.toFixed(1)}" x2="${opX.toFixed(1)}" y2="${no2H - pad.bottom}" stroke="#0284c7" stroke-width="1.3" stroke-dasharray="4 2" />
  <line x1="${pad.left}" y1="${opY.toFixed(1)}" x2="${opX.toFixed(1)}" y2="${opY.toFixed(1)}" stroke="#0284c7" stroke-width="1.3" stroke-dasharray="4 2" />
  <circle cx="${opX.toFixed(1)}" cy="${opY.toFixed(1)}" r="5" fill="#0284c7" stroke="#ffffff" stroke-width="1.8" />
  <text x="${Math.min(opX + 8, no2W - 190).toFixed(1)}" y="${Math.max(opY - 8, pad.top + 14).toFixed(1)}" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="10.5" font-weight="bold">Q_p=${fmtNum(section3.QpMw, 2)} МВт; K_NO2=${fmtNum(section3.effectiveKno2, 3)}</text>
</svg>`.trim();
}

/**
 * 4. Рисунок 5.1 — Чертеж генерального плана СЗЗ по 8 румбам (SVG)
 */
export function getSzzPlanSvgString(result: CourseworkCalculationResult): string {
  const { input, section5 } = result;
  const w = 680;
  const h = 330;
  const cx = 195;
  const cy = 162;
  const maxR = 114;
  const maxSzzVal = Math.max(
    section5.szzBaseL0 * 1.15,
    ...section5.szzDirections.map((d) => d.lpAccepted)
  );
  const scaleSzz = (val: number) => (val / Math.max(1, maxSzzVal)) * maxR;

  const polar = (angleDeg: number, r: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  const calcPoly = section5.szzDirections
    .map((d) => {
      const pt = polar(d.angleDeg, scaleSzz(d.lpCalculated));
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const accPoly = section5.szzDirections
    .map((d) => {
      const pt = polar(d.angleDeg, scaleSzz(d.lpAccepted));
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const baseR = scaleSzz(section5.szzBaseL0);

  const circles = [0.25, 0.5, 0.75, 1]
    .map((frac) => `<circle cx="${cx}" cy="${cy}" r="${(maxR * frac).toFixed(1)}" fill="none" stroke="#e2e8f0" stroke-width="0.9" />`)
    .join('');

  const rays = section5.szzDirections
    .map((d) => {
      const outer = polar(d.angleDeg, maxR);
      const lbl = polar(d.angleDeg, maxR + 22);
      return `
      <line x1="${cx}" y1="${cy}" x2="${outer.x.toFixed(1)}" y2="${outer.y.toFixed(1)}" stroke="#cbd5e1" stroke-width="1" />
      <text x="${lbl.x.toFixed(1)}" y="${(lbl.y + 3).toFixed(1)}" text-anchor="middle" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="10" font-weight="bold">${d.label} (${fmtNum(d.lpAccepted, 0)}м)</text>
    `;
    })
    .join('');

  const tableRows = section5.szzDirections
    .map((d, idx) => {
      const y = 94 + idx * 18.5;
      return `
      ${idx > 0 ? `<line x1="0" y1="${y}" x2="280" y2="${y}" stroke="#e2e8f0" stroke-width="0.7" />` : ''}
      <text x="45" y="${y + 13}" text-anchor="middle" fill="#1e293b" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">${d.label}</text>
      <text x="120" y="${y + 13}" text-anchor="middle" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">${fmtNum(d.Pp, 1)}</text>
      <text x="185" y="${y + 13}" text-anchor="middle" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">${fmtNum(d.lpCalculated, 0)}</text>
      <text x="245" y="${y + 13}" text-anchor="middle" fill="#0369a1" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5" font-weight="bold">${fmtNum(d.lpAccepted, 0)}</text>
    `;
    })
    .join('');

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect x="2" y="2" width="${w - 4}" height="${h - 4}" fill="#ffffff" stroke="#0f172a" stroke-width="1.5" />
  ${circles}
  ${rays}
  <circle cx="${cx}" cy="${cy}" r="${baseR.toFixed(1)}" fill="none" stroke="#475569" stroke-width="1.4" stroke-dasharray="5 3" />
  <polygon points="${accPoly}" fill="rgba(2, 132, 199, 0.15)" stroke="#0284c7" stroke-width="2.2" />
  <polygon points="${calcPoly}" fill="none" stroke="#d97706" stroke-width="1.5" stroke-dasharray="3 2" />
  <rect x="${cx - 8}" y="${cy - 8}" width="16" height="16" fill="#0f172a" />
  <circle cx="${cx}" cy="${cy}" r="3" fill="#ffffff" />

  <g transform="translate(375, 24)">
    <text x="0" y="14" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="11" font-weight="bold">Параметры СЗЗ (${input.cityName})</text>
    <text x="0" y="30" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="10">• Суммарный КОП = ${fmtNum(section5.kopTotal, 2)}</text>
    <text x="0" y="45" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="10">• Категория опасности: ${section5.kopCategory}</text>
    <text x="0" y="60" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="10">• Базовый размер l_0 = ${section5.szzBaseL0} м</text>

    <rect x="0" y="74" width="280" height="170" fill="#ffffff" stroke="#334155" stroke-width="1" />
    <line x1="0" y1="94" x2="280" y2="94" stroke="#334155" stroke-width="1" />
    <text x="45" y="88" text-anchor="middle" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5" font-weight="bold">Румб</text>
    <text x="120" y="88" text-anchor="middle" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5" font-weight="bold">P_p, %</text>
    <text x="185" y="88" text-anchor="middle" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5" font-weight="bold">Расчет l_p, м</text>
    <text x="245" y="88" text-anchor="middle" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5" font-weight="bold">Принято, м</text>
    ${tableRows}

    <line x1="2" y1="258" x2="22" y2="258" stroke="#0284c7" stroke-width="2.2" />
    <text x="28" y="261" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">Принятая граница СЗЗ max(l_0; l_p)</text>
    <line x1="2" y1="274" x2="22" y2="274" stroke="#d97706" stroke-width="1.5" stroke-dasharray="3 2" />
    <text x="28" y="277" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">Расчетный контур l_p = l_0 · P_p / 12,5</text>
    <line x1="2" y1="290" x2="22" y2="290" stroke="#475569" stroke-width="1.4" stroke-dasharray="5 3" />
    <text x="28" y="293" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">Нормативная граница l_0 = ${section5.szzBaseL0} м</text>
  </g>
</svg>`.trim();
}

/**
 * 5. Рисунок 5.2 — Осевой профиль концентрации факела Cx(x) по ОНД-86 (SVG)
 */
export function getPlumeAxialSvgString(result: CourseworkCalculationResult): string {
  const { input, section4, section5 } = result;
  const w = 700;
  const h = 340;
  const pad = { top: 112, right: 28, bottom: 44, left: 62 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  const maxXVal = section5.axialCurve[section5.axialCurve.length - 1]?.x || 2500;
  const maxCVal = Math.max(
    section5.Cm + section5.cFonDominant,
    section5.pdkDominant * 1.15,
    0.05
  );

  const mapX = (x: number) => pad.left + (Math.min(x, maxXVal) / maxXVal) * plotW;
  const mapY = (c: number) => pad.top + plotH - (Math.min(c, maxCVal) / maxCVal) * plotH;

  const axialPath = section5.axialCurve
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapX(pt.x).toFixed(1)} ${mapY(pt.cx + section5.cFonDominant).toFixed(1)}`)
    .join(' ');
  const axialArea = `${axialPath} L ${mapX(maxXVal).toFixed(1)} ${mapY(0).toFixed(1)} L ${mapX(0).toFixed(1)} ${mapY(0).toFixed(1)} Z`;

  const xmX = mapX(section5.Xm);
  const xmY = mapY(section5.Cm + section5.cFonDominant);
  const ptX = mapX(input.pointX);
  const ptCxY = mapY(section5.Cx + section5.cFonDominant);
  const ptCyY = mapY(section5.cEffectivePoint);
  const pdkY = mapY(section5.pdkDominant);

  const hTicks = [0, 0.25, 0.5, 0.75, 1]
    .map((frac) => {
      const val = maxCVal * frac;
      const y = mapY(val);
      return `
      <line x1="${pad.left}" y1="${y}" x2="${w - pad.right}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="3 3" />
      <text x="${pad.left - 8}" y="${y + 3.5}" text-anchor="end" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">${fmtNum(val, 3)}</text>
    `;
    })
    .join('');

  const vTicks = [0, 0.2, 0.4, 0.6, 0.8, 1]
    .map((frac) => {
      const xv = Math.round(maxXVal * frac);
      const x = mapX(xv);
      return `
      <line x1="${x}" y1="${pad.top}" x2="${x}" y2="${h - pad.bottom}" stroke="#e2e8f0" stroke-dasharray="3 3" />
      <text x="${x}" y="${h - pad.bottom + 16}" text-anchor="middle" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">${xv}</text>
    `;
    })
    .join('');

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect x="2" y="2" width="${w - 4}" height="${h - 4}" fill="#ffffff" stroke="#0f172a" stroke-width="1.5" />

  <!-- Труба и факел сверху -->
  <line x1="${pad.left}" y1="94" x2="${w - pad.right}" y2="94" stroke="#334155" stroke-width="1.2" />
  <polygon points="${pad.left - 5},94 ${pad.left + 5},94 ${pad.left + 3},42 ${pad.left - 3},42" fill="#475569" stroke="#0f172a" stroke-width="1.2" />
  <text x="${pad.left + 10}" y="68" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="10" font-weight="bold">H=${fmtNum(input.H, 0)}м</text>
  <path d="M ${pad.left} 40 C ${pad.left + 60} 18, ${xmX - 40} 14, ${w - pad.right} 14 L ${w - pad.right} 93 C ${xmX + 80} 93, ${xmX - 20} 93, ${pad.left} 44 Z" fill="rgba(2, 132, 199, 0.11)" stroke="#0284c7" stroke-width="1.2" stroke-dasharray="4 2" />
  <path d="M ${pad.left} 42 Q ${pad.left + 70} 26, ${w - pad.right} 28" fill="none" stroke="#0369a1" stroke-width="1.2" stroke-dasharray="6 3" />
  <text x="${pad.left + 165}" y="24" fill="#0369a1" font-family="'Times New Roman', Arial, sans-serif" font-size="10" font-weight="bold">Факел дымовых газов (ветер u_м = ${fmtNum(section5.uM, 2)} м/с →)</text>

  <!-- График концентрации -->
  ${hTicks}
  ${vTicks}
  <line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${h - pad.bottom}" stroke="#0f172a" stroke-width="1.3" />
  <line x1="${pad.left}" y1="${h - pad.bottom}" x2="${w - pad.right}" y2="${h - pad.bottom}" stroke="#0f172a" stroke-width="1.3" />

  <!-- ПДК -->
  <line x1="${pad.left}" y1="${pdkY}" x2="${w - pad.right}" y2="${pdkY}" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="6 3" />
  <text x="${w - pad.right - 4}" y="${pdkY - 5}" text-anchor="end" fill="#dc2626" font-family="'Times New Roman', Arial, sans-serif" font-size="10" font-weight="bold">ПДК_мр = ${fmtNum(section5.pdkDominant, 3)} мг/м³</text>

  <!-- Эпюра Cx -->
  <path d="${axialArea}" fill="rgba(2, 132, 199, 0.13)" />
  <path d="${axialPath}" fill="none" stroke="#0284c7" stroke-width="2.3" />

  <!-- X_м -->
  <line x1="${xmX.toFixed(1)}" y1="94" x2="${xmX.toFixed(1)}" y2="${h - pad.bottom}" stroke="#0f766e" stroke-width="1.2" stroke-dasharray="3 2" />
  <circle cx="${xmX.toFixed(1)}" cy="${xmY.toFixed(1)}" r="4.5" fill="#0f766e" stroke="#ffffff" stroke-width="1.5" />
  <text x="${(xmX + 6).toFixed(1)}" y="${Math.max(xmY - 6, pad.top + 12).toFixed(1)}" fill="#0f766e" font-family="'Times New Roman', Arial, sans-serif" font-size="10" font-weight="bold">X_м = ${fmtNum(section5.Xm, 1)} м (C_м+C_ф = ${fmtNum(section5.Cm + section5.cFonDominant, 4)})</text>

  <!-- Точка X, Y -->
  <line x1="${ptX.toFixed(1)}" y1="94" x2="${ptX.toFixed(1)}" y2="${h - pad.bottom}" stroke="#d97706" stroke-width="1.2" stroke-dasharray="3 2" />
  <circle cx="${ptX.toFixed(1)}" cy="${ptCxY.toFixed(1)}" r="4" fill="#d97706" stroke="#ffffff" stroke-width="1.3" />
  <circle cx="${ptX.toFixed(1)}" cy="${ptCyY.toFixed(1)}" r="5" fill="#059669" stroke="#ffffff" stroke-width="1.5" />
  <text x="${Math.min(ptX + 7, w - 190).toFixed(1)}" y="${Math.max(ptCyY - 6, pad.top + 24).toFixed(1)}" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="10" font-weight="bold">Точка (X=${input.pointX}м; Y=${input.pointY}м): C=${fmtNum(section5.cEffectivePoint, 4)}</text>

  <text x="${pad.left + plotW / 2}" y="${h - 8}" text-anchor="middle" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="11" font-weight="bold">Расстояние от дымовой трубы вдоль оси факела X, м</text>
  <text x="16" y="${pad.top + plotH / 2}" text-anchor="middle" transform="rotate(-90 16 ${pad.top + plotH / 2})" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="11" font-weight="bold">Концентрация C, мг/м³</text>
</svg>`.trim();
}

/**
 * 6. Рисунок 5.3 — Поперечный профиль факела Cy(y) и ситуационный план расчетной точки (SVG)
 */
export function getPlumeTransverseSvgString(result: CourseworkCalculationResult): string {
  const { input, section5 } = result;
  const w = 680;
  const h = 250;
  const pad = { top: 24, right: 24, bottom: 42, left: 56 };
  const plotW = 350 - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  const minYVal = section5.transverseCurve[0]?.y ?? -600;
  const maxYVal = section5.transverseCurve[section5.transverseCurve.length - 1]?.y ?? 600;
  const maxCyAxis = Math.max(
    section5.Cx + section5.cFonDominant,
    section5.pdkDominant * 1.1,
    0.05
  );

  const mapYPos = (y: number) =>
    pad.left + ((y - minYVal) / Math.max(1, maxYVal - minYVal)) * plotW;
  const mapCyVal = (c: number) =>
    pad.top + plotH - (Math.min(c, maxCyAxis) / maxCyAxis) * plotH;

  const trPath = section5.transverseCurve
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapYPos(pt.y).toFixed(1)} ${mapCyVal(pt.cTotal).toFixed(1)}`)
    .join(' ');

  const hTicks = [0, 0.25, 0.5, 0.75, 1]
    .map((frac) => {
      const val = maxCyAxis * frac;
      const y = mapCyVal(val);
      return `
      <line x1="${pad.left}" y1="${y}" x2="${350 - pad.right}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="3 3" />
      <text x="${pad.left - 6}" y="${y + 3.5}" text-anchor="end" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9">${fmtNum(val, 3)}</text>
    `;
    })
    .join('');

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect x="2" y="2" width="${w - 4}" height="${h - 4}" fill="#ffffff" stroke="#0f172a" stroke-width="1.5" />
  ${hTicks}
  <line x1="${mapYPos(0).toFixed(1)}" y1="${pad.top}" x2="${mapYPos(0).toFixed(1)}" y2="${h - pad.bottom}" stroke="#94a3b8" stroke-dasharray="3 2" />
  <line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${h - pad.bottom}" stroke="#0f172a" stroke-width="1.2" />
  <line x1="${pad.left}" y1="${h - pad.bottom}" x2="${350 - pad.right}" y2="${h - pad.bottom}" stroke="#0f172a" stroke-width="1.2" />

  <path d="${trPath}" fill="none" stroke="#0f766e" stroke-width="2.2" />

  <line x1="${mapYPos(input.pointY).toFixed(1)}" y1="${mapCyVal(section5.cEffectivePoint).toFixed(1)}" x2="${mapYPos(input.pointY).toFixed(1)}" y2="${h - pad.bottom}" stroke="#059669" stroke-width="1.2" stroke-dasharray="3 2" />
  <circle cx="${mapYPos(input.pointY).toFixed(1)}" cy="${mapCyVal(section5.cEffectivePoint).toFixed(1)}" r="4.5" fill="#059669" stroke="#ffffff" stroke-width="1.5" />

  <text x="${mapYPos(minYVal).toFixed(1)}" y="${h - pad.bottom + 15}" text-anchor="middle" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">${minYVal}</text>
  <text x="${mapYPos(0).toFixed(1)}" y="${h - pad.bottom + 15}" text-anchor="middle" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">0</text>
  <text x="${mapYPos(maxYVal).toFixed(1)}" y="${h - pad.bottom + 15}" text-anchor="middle" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">${maxYVal}</text>
  <text x="${pad.left + plotW / 2}" y="${h - 8}" text-anchor="middle" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="10.5" font-weight="bold">Поперечная координата Y, м (при X = ${input.pointX} м)</text>

  <!-- Правая половина: Ситуационный план -->
  <g transform="translate(370, 24)">
    <rect x="0" y="0" width="285" height="195" fill="#f8fafc" stroke="#334155" stroke-width="1.2" />
    <text x="142" y="16" text-anchor="middle" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="10" font-weight="bold">Ситуационный план расчетной точки (X; Y)</text>
    <line x1="26" y1="115" x2="260" y2="115" stroke="#0f172a" stroke-width="1.3" />
    <line x1="40" y1="175" x2="40" y2="30" stroke="#0f172a" stroke-width="1.3" />
    <polygon points="40,115 250,62 250,168" fill="rgba(2, 132, 199, 0.12)" stroke="#0284c7" stroke-width="1" stroke-dasharray="4 2" />
    <circle cx="40" cy="115" r="4.5" fill="#0f172a" />
    <text x="45" y="130" fill="#1e293b" font-family="'Times New Roman', Arial, sans-serif" font-size="9">Труба (0;0)</text>

    <line x1="190" y1="115" x2="190" y2="76" stroke="#059669" stroke-width="1.2" stroke-dasharray="3 2" />
    <line x1="40" y1="76" x2="190" y2="76" stroke="#059669" stroke-width="1.2" stroke-dasharray="3 2" />
    <circle cx="190" cy="76" r="5" fill="#059669" stroke="#ffffff" stroke-width="1.5" />
    <text x="190" y="66" text-anchor="middle" fill="#065f46" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5" font-weight="bold">Точка (${input.pointX}; ${input.pointY})</text>
    <text x="115" y="128" text-anchor="middle" fill="#334155" font-family="'Times New Roman', Arial, sans-serif" font-size="9">X = ${input.pointX} м</text>
    <text x="218" y="98" fill="#065f46" font-family="'Times New Roman', Arial, sans-serif" font-size="9">Y = ${input.pointY} м</text>
    <text x="142" y="184" text-anchor="middle" fill="#1e293b" font-family="'Times New Roman', Arial, sans-serif" font-size="9.5">S_1=${fmtNum(section5.S1, 3)}; S_2=${fmtNum(section5.S2, 3)}; C_действ=${fmtNum(section5.cEffectivePoint, 4)} мг/м³</text>
  </g>
</svg>`.trim();
}

/**
 * 7. Рисунок 6.1 — Диаграмма экономического ущерба (SVG)
 */
export function getDamageComparisonSvgString(result: CourseworkCalculationResult): string {
  const { input, section6, section7, etaComparison } = result;
  const w = 660;
  const h = 220;

  const maxVal = Math.max(1, section6.totalPossibleDamageFull);
  const barMaxW = 340;

  const items = [
    {
      label: 'Без золоуловителя (η_з = 0)',
      val: section6.totalPossibleDamageFull,
      color: '#dc2626',
    },
    {
      label: `Принятая очистка (η_з = ${fmtNum(input.etaZ, 2)})`,
      val: section6.totalActualDamageFull,
      color: '#0284c7',
    },
    {
      label: 'Высокоэффективная очистка (η_з = 0,98)',
      val: Math.max(0, section6.totalPossibleDamageFull - etaComparison.eta098.preventedDamageTotal),
      color: '#059669',
    },
  ];

  const bars = items
    .map((it, idx) => {
      const y = 46 + idx * 42;
      const bw = Math.max(6, (it.val / maxVal) * barMaxW);
      return `
      <text x="20" y="${y + 15}" fill="#1e293b" font-family="'Times New Roman', Arial, sans-serif" font-size="10" font-weight="bold">${it.label}</text>
      <rect x="225" y="${y}" width="${bw.toFixed(1)}" height="22" rx="2" fill="${it.color}" opacity="0.88" />
      <text x="${(225 + bw + 8).toFixed(1)}" y="${y + 15}" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="10" font-weight="bold">${fmtNum(it.val, 2)} у.е./год</text>
    `;
    })
    .join('');

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect x="2" y="2" width="${w - 4}" height="${h - 4}" fill="#ffffff" stroke="#0f172a" stroke-width="1.5" />
  <text x="20" y="24" fill="#0f172a" font-family="'Times New Roman', Arial, sans-serif" font-size="11" font-weight="bold">Сопоставление полного экономического ущерба и эффекта газоочистки (у.е./год)</text>
  ${bars}
  <line x1="20" y1="174" x2="${w - 20}" y2="174" stroke="#cbd5e1" stroke-width="1" />
  <text x="20" y="195" fill="#1e293b" font-family="'Times New Roman', Arial, sans-serif" font-size="10">У_пред = ${fmtNum(section6.preventedDamageTotal, 2)} у.е./год | З_тек = ${fmtNum(section7.totalCurrentCostsZtek, 2)} у.е./год | Чистый эффект Э_х = ${fmtNum(section7.netEconomicEfficiencyEx, 2)} у.е./год</text>
</svg>`.trim();
}
