import React, { useState } from 'react';
import { NO2_CURVES } from '../data/referenceData';
import { CourseworkCalculationResult, fmtNum } from '../utils/calculations';

interface ChartsPanelProps {
  result: CourseworkCalculationResult;
}

export const ChartsPanel: React.FC<ChartsPanelProps> = ({ result }) => {
  const [hoveredAxialIdx, setHoveredAxialIdx] = useState<number | null>(null);
  const [hoveredSzzIdx, setHoveredSzzIdx] = useState<number | null>(null);

  const { input, section3, section4, section5 } = result;

  // --- 1. ГРАФИК РИС. 6.2 (K_NO2 от Q_p, логарифмическая ось X от 0.5 до 100 МВт) ---
  const no2W = 540;
  const no2H = 290;
  const no2Pad = { top: 22, right: 24, bottom: 44, left: 54 };
  const no2PlotW = no2W - no2Pad.left - no2Pad.right;
  const no2PlotH = no2H - no2Pad.top - no2Pad.bottom;

  const logMin = Math.log10(0.5);
  const logMax = Math.log10(100);
  const kMin = 0;
  const kMax = 0.42;

  const mapQToX = (qMw: number) => {
    const clamped = Math.max(0.5, Math.min(100, qMw));
    return no2Pad.left + ((Math.log10(clamped) - logMin) / (logMax - logMin)) * no2PlotW;
  };
  const mapKToY = (k: number) => {
    const clamped = Math.max(kMin, Math.min(kMax, k));
    return no2Pad.top + no2PlotH - ((clamped - kMin) / (kMax - kMin)) * no2PlotH;
  };

  const opX = mapQToX(section3.QpMw);
  const opY = mapKToY(section3.effectiveKno2);
  const logTicks = [0.5, 1, 2, 5, 10, 20, 50, 100];
  const kTicks = [0, 0.1, 0.2, 0.3, 0.4];

  // --- 2. РОЗА ВЕТРОВ И СЗЗ ПО 8 РУМБАМ ---
  const radarSize = 320;
  const cx = radarSize / 2;
  const cy = radarSize / 2;
  const maxR = 114;
  const maxSzzVal = Math.max(
    section5.szzBaseL0 * 1.15,
    ...section5.szzDirections.map((d) => d.lpAccepted)
  );
  const scaleSzz = (val: number) => (val / Math.max(1, maxSzzVal)) * maxR;

  const polarPoint = (angleDeg: number, radius: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    };
  };

  const szzCalcPolygon = section5.szzDirections
    .map((d) => {
      const pt = polarPoint(d.angleDeg, scaleSzz(d.lpCalculated));
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const szzAcceptedPolygon = section5.szzDirections
    .map((d) => {
      const pt = polarPoint(d.angleDeg, scaleSzz(d.lpAccepted));
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const baseCircleR = scaleSzz(section5.szzBaseL0);
  const activeSzzDir =
    hoveredSzzIdx !== null ? section5.szzDirections[hoveredSzzIdx] : null;

  // --- 3. ОСЕВАЯ КОНЦЕНТРАЦИЯ C_x(X) ---
  const plW = 680;
  const plH = 290;
  const plPad = { top: 24, right: 26, bottom: 44, left: 60 };
  const plPlotW = plW - plPad.left - plPad.right;
  const plPlotH = plH - plPad.top - plPad.bottom;

  const maxXVal = section5.axialCurve[section5.axialCurve.length - 1]?.x || 2500;
  const maxCVal = Math.max(
    section5.Cm + section5.cFonDominant,
    section5.pdkDominant * 1.15,
    0.05
  );

  const mapDistX = (x: number) => plPad.left + (x / maxXVal) * plPlotW;
  const mapConcY = (c: number) =>
    plPad.top + plPlotH - (Math.min(c, maxCVal) / maxCVal) * plPlotH;

  const axialPath = section5.axialCurve
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapDistX(pt.x).toFixed(1)} ${mapConcY(pt.cx + section5.cFonDominant).toFixed(1)}`)
    .join(' ');

  const axialAreaPath = `${axialPath} L ${mapDistX(maxXVal).toFixed(1)} ${mapConcY(0).toFixed(1)} L ${mapDistX(0).toFixed(1)} ${mapConcY(0).toFixed(1)} Z`;

  const pdkLineY = mapConcY(section5.pdkDominant);
  const fonLineY = mapConcY(section5.cFonDominant);
  const xmPlotX = mapDistX(Math.min(section5.Xm, maxXVal));
  const xmPlotY = mapConcY(section5.Cm + section5.cFonDominant);
  const targetXPlot = mapDistX(Math.min(input.pointX, maxXVal));
  const targetCxPlotY = mapConcY(section5.Cx + section5.cFonDominant);
  const targetCyPlotY = mapConcY(section5.cEffectivePoint);

  const probedPt =
    hoveredAxialIdx !== null ? section5.axialCurve[hoveredAxialIdx] : null;

  // --- 4. ПОПЕРЕЧНОЕ СЕЧЕНИЕ C_y(Y) ---
  const trW = 460;
  const trH = 260;
  const trPad = { top: 22, right: 24, bottom: 42, left: 58 };
  const trPlotW = trW - trPad.left - trPad.right;
  const trPlotH = trH - trPad.top - trPad.bottom;

  const minYVal = section5.transverseCurve[0]?.y ?? -600;
  const maxYVal = section5.transverseCurve[section5.transverseCurve.length - 1]?.y ?? 600;
  const maxCyAxis = Math.max(
    section5.Cx + section5.cFonDominant,
    section5.pdkDominant * 1.1,
    0.05
  );

  const mapYPos = (y: number) =>
    trPad.left + ((y - minYVal) / Math.max(1, maxYVal - minYVal)) * trPlotW;
  const mapCyVal = (c: number) =>
    trPad.top + trPlotH - (Math.min(c, maxCyAxis) / maxCyAxis) * trPlotH;

  const transversePath = section5.transverseCurve
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapYPos(pt.y).toFixed(1)} ${mapCyVal(pt.cTotal).toFixed(1)}`)
    .join(' ');

  return (
    <div className="space-y-6">
      {/* Верхний ряд: Рис. 6.2 + Роза ветров и СЗЗ */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* График 1: Рис. 6.2 K_NO2 */}
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Рис. 6.2 — Зависимость K<sub>NO2</sub> от тепловой мощности топки Q<sub>p</sub>
              </h3>
              <p className="text-xs text-slate-500">
                Логарифмическая интерполяция по группам топлива (Хрусталев Б.М., с. 480)
              </p>
            </div>
            <div className="text-xs font-mono tabular-nums text-slate-800">
              Q<sub>p</sub> = <strong>{fmtNum(section3.QpMw, 2)} МВт</strong> · K<sub>NO2</sub> ={' '}
              <strong className="text-sky-700">{fmtNum(section3.effectiveKno2, 3)} кг/ГДж</strong>
            </div>
          </div>

          <svg viewBox={`0 0 ${no2W} ${no2H}`} className="w-full h-auto select-none">
            {/* Сетка Y */}
            {kTicks.map((kt) => {
              const y = mapKToY(kt);
              return (
                <g key={kt}>
                  <line
                    x1={no2Pad.left}
                    y1={y}
                    x2={no2W - no2Pad.right}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeDasharray={kt === 0 ? undefined : '3 3'}
                  />
                  <text
                    x={no2Pad.left - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-500 text-[10px] font-mono"
                  >
                    {fmtNum(kt, 1)}
                  </text>
                </g>
              );
            })}

            {/* Сетка X (логарифмическая) */}
            {logTicks.map((qt) => {
              const x = mapQToX(qt);
              return (
                <g key={qt}>
                  <line
                    x1={x}
                    y1={no2Pad.top}
                    x2={x}
                    y2={no2H - no2Pad.bottom}
                    stroke="#e2e8f0"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={x}
                    y={no2H - no2Pad.bottom + 16}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px] font-mono"
                  >
                    {qt}
                  </text>
                </g>
              );
            })}

            {/* Оси */}
            <line
              x1={no2Pad.left}
              y1={no2Pad.top}
              x2={no2Pad.left}
              y2={no2H - no2Pad.bottom}
              stroke="#64748b"
              strokeWidth={1.2}
            />
            <line
              x1={no2Pad.left}
              y1={no2H - no2Pad.bottom}
              x2={no2W - no2Pad.right}
              y2={no2H - no2Pad.bottom}
              stroke="#64748b"
              strokeWidth={1.2}
            />

            {/* Подписи осей */}
            <text
              x={no2Pad.left + no2PlotW / 2}
              y={no2H - 8}
              textAnchor="middle"
              className="fill-slate-700 text-[11px] font-medium"
            >
              Тепловая мощность топки Q_p, МВт (логарифмическая шкала)
            </text>
            <text
              x={14}
              y={no2Pad.top + no2PlotH / 2}
              textAnchor="middle"
              transform={`rotate(-90 14 ${no2Pad.top + no2PlotH / 2})`}
              className="fill-slate-700 text-[11px] font-medium"
            >
              K_NO2, кг/ГДж
            </text>

            {/* 4 кривые */}
            {([1, 2, 3, 4] as const).map((grp) => {
              const curve = NO2_CURVES[grp];
              const isActive = grp === input.no2CurveGroup;
              const dPath = curve.points
                .map(
                  (pt, idx) =>
                    `${idx === 0 ? 'M' : 'L'} ${mapQToX(pt.qMw).toFixed(1)} ${mapKToY(pt.kNo2).toFixed(1)}`
                )
                .join(' ');
              const lastPt = curve.points[curve.points.length - 1];
              return (
                <g key={grp}>
                  <path
                    d={dPath}
                    fill="none"
                    stroke={curve.color}
                    strokeWidth={isActive ? 2.6 : 1.4}
                    opacity={isActive ? 1 : 0.42}
                  />
                  <text
                    x={mapQToX(lastPt.qMw) - 4}
                    y={mapKToY(lastPt.kNo2) - 5}
                    textAnchor="end"
                    fill={curve.color}
                    className="text-[10px] font-mono font-semibold"
                    opacity={isActive ? 1 : 0.65}
                  >
                    {grp}
                  </text>
                </g>
              );
            })}

            {/* Перекрестие рабочей точки */}
            <line
              x1={opX}
              y1={opY}
              x2={opX}
              y2={no2H - no2Pad.bottom}
              stroke="#0284c7"
              strokeWidth={1.2}
              strokeDasharray="4 3"
            />
            <line
              x1={no2Pad.left}
              y1={opY}
              x2={opX}
              y2={opY}
              stroke="#0284c7"
              strokeWidth={1.2}
              strokeDasharray="4 3"
            />
            <circle cx={opX} cy={opY} r={5} fill="#0284c7" stroke="#ffffff" strokeWidth={2} />
            <rect
              x={Math.min(opX + 8, no2W - 140)}
              y={Math.max(opY - 26, no2Pad.top)}
              width={116}
              height={22}
              rx={4}
              fill="#0f172a"
            />
            <text
              x={Math.min(opX + 14, no2W - 134)}
              y={Math.max(opY - 11, no2Pad.top + 15)}
              className="fill-white text-[10px] font-mono"
            >
              ({fmtNum(section3.QpMw, 2)} МВт; {fmtNum(section3.effectiveKno2, 3)})
            </text>
          </svg>

          <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
            {([1, 2, 3, 4] as const).map((grp) => {
              const curve = NO2_CURVES[grp];
              const isActive = grp === input.no2CurveGroup;
              return (
                <div
                  key={grp}
                  className={`flex items-center gap-1.5 ${
                    isActive ? 'font-semibold text-slate-900' : 'text-slate-500'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: curve.color, opacity: isActive ? 1 : 0.45 }}
                  />
                  <span className="truncate">{curve.name.replace('Кривая ', '')}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* График 2: Роза ветров и СЗЗ */}
        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
          <div className="mb-2">
            <h3 className="text-sm font-semibold text-slate-900">
              Роза ветров и санитарно-защитная зона (СЗЗ)
            </h3>
            <p className="text-xs text-slate-500">
              {input.cityName} · Категория {section5.kopCategory} · l<sub>0</sub> = {section5.szzBaseL0} м
            </p>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center">
            <svg viewBox={`0 0 ${radarSize} ${radarSize}`} className="w-full max-w-[310px] h-auto select-none">
              {/* Концентрические круги */}
              {[0.25, 0.5, 0.75, 1].map((frac) => (
                <circle
                  key={frac}
                  cx={cx}
                  cy={cy}
                  r={maxR * frac}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth={1}
                />
              ))}

              {/* Оси румбов */}
              {section5.szzDirections.map((d) => {
                const outer = polarPoint(d.angleDeg, maxR);
                const lbl = polarPoint(d.angleDeg, maxR + 18);
                return (
                  <g key={d.key}>
                    <line
                      x1={cx}
                      y1={cy}
                      x2={outer.x}
                      y2={outer.y}
                      stroke="#cbd5e1"
                      strokeWidth={1}
                    />
                    <text
                      x={lbl.x}
                      y={lbl.y + 3.5}
                      textAnchor="middle"
                      className="fill-slate-700 text-[11px] font-semibold"
                    >
                      {d.label}
                    </text>
                  </g>
                );
              })}

              {/* Базовая окружность СЗЗ l_0 */}
              <circle
                cx={cx}
                cy={cy}
                r={baseCircleR}
                fill="none"
                stroke="#64748b"
                strokeWidth={1.4}
                strokeDasharray="4 3"
              />

              {/* Принятая СЗЗ max(l_0, l_p) */}
              <polygon
                points={szzAcceptedPolygon}
                fill="rgba(2, 132, 199, 0.14)"
                stroke="#0284c7"
                strokeWidth={2}
              />

              {/* Расчетный контур l_p */}
              <polygon
                points={szzCalcPolygon}
                fill="none"
                stroke="#d97706"
                strokeWidth={1.5}
                strokeDasharray="3 2"
              />

              {/* Интерактивные узлы по 8 румбам */}
              {section5.szzDirections.map((d, idx) => {
                const pt = polarPoint(d.angleDeg, scaleSzz(d.lpAccepted));
                const isHov = hoveredSzzIdx === idx;
                return (
                  <g
                    key={d.key}
                    onMouseEnter={() => setHoveredSzzIdx(idx)}
                    onMouseLeave={() => setHoveredSzzIdx(null)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isHov ? 6 : 3.8}
                      fill={isHov ? '#0369a1' : '#0284c7'}
                      stroke="#ffffff"
                      strokeWidth={1.5}
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="mt-2 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
            {activeSzzDir ? (
              <div className="font-mono tabular-nums text-slate-800">
                <strong>{activeSzzDir.fullName}</strong>: P = {fmtNum(activeSzzDir.Pp, 1)}% · l<sub>p</sub> ={' '}
                {fmtNum(activeSzzDir.lpCalculated, 0)} м · Принято:{' '}
                <strong className="text-sky-700">{fmtNum(activeSzzDir.lpAccepted, 0)} м</strong>
              </div>
            ) : (
              <div className="flex items-center gap-4 text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-sky-600 inline-block" /> Принятая СЗЗ
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-amber-600 inline-block" /> Расчет l<sub>p</sub>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 border-t border-dashed border-slate-500 inline-block" /> База l<sub>0</sub>
                </span>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Нижний ряд: Профиль рассеивания C_x(X) и поперечное сечение C_y(Y) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* График 3: Профиль C_x(X) по оси факела */}
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Распределение приземной концентрации по оси факела C<sub>x</sub>(X) + C<sub>ф</sub>
              </h3>
              <p className="text-xs text-slate-500">
                Доминирующее ЗВ: {section4.dominantPollutant.shortName} · X<sub>м</sub> ={' '}
                {fmtNum(section5.Xm, 1)} м · C<sub>м</sub> = {fmtNum(section5.Cm, 4)} мг/м³
              </p>
            </div>
            <div className="text-xs font-mono tabular-nums text-slate-700">
              {probedPt ? (
                <span>
                  Зонд: X = <strong>{probedPt.x} м</strong> · C ={' '}
                  <strong className="text-sky-700">
                    {fmtNum(probedPt.cx + section5.cFonDominant, 4)} мг/м³
                  </strong>
                </span>
              ) : (
                <span>Наведите курсор на кривую для замера</span>
              )}
            </div>
          </div>

          <svg viewBox={`0 0 ${plW} ${plH}`} className="w-full h-auto select-none">
            {/* Сетка Y */}
            {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
              const val = maxCVal * frac;
              const y = mapConcY(val);
              return (
                <g key={frac}>
                  <line
                    x1={plPad.left}
                    y1={y}
                    x2={plW - plPad.right}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeDasharray={frac === 0 ? undefined : '3 3'}
                  />
                  <text
                    x={plPad.left - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-500 text-[10px] font-mono"
                  >
                    {fmtNum(val, 3)}
                  </text>
                </g>
              );
            })}

            {/* Сетка X */}
            {[0, 0.2, 0.4, 0.6, 0.8, 1].map((frac) => {
              const xVal = Math.round(maxXVal * frac);
              const x = mapDistX(xVal);
              return (
                <g key={frac}>
                  <line
                    x1={x}
                    y1={plPad.top}
                    x2={x}
                    y2={plH - plPad.bottom}
                    stroke="#e2e8f0"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={x}
                    y={plH - plPad.bottom + 16}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px] font-mono"
                  >
                    {xVal}
                  </text>
                </g>
              );
            })}

            {/* Оси */}
            <line
              x1={plPad.left}
              y1={plPad.top}
              x2={plPad.left}
              y2={plH - plPad.bottom}
              stroke="#64748b"
              strokeWidth={1.2}
            />
            <line
              x1={plPad.left}
              y1={plH - plPad.bottom}
              x2={plW - plPad.right}
              y2={plH - plPad.bottom}
              stroke="#64748b"
              strokeWidth={1.2}
            />

            {/* Линия ПДК_мр */}
            <line
              x1={plPad.left}
              y1={pdkLineY}
              x2={plW - plPad.right}
              y2={pdkLineY}
              stroke="#dc2626"
              strokeWidth={1.5}
              strokeDasharray="6 4"
            />
            <text
              x={plW - plPad.right - 4}
              y={pdkLineY - 5}
              textAnchor="end"
              className="fill-red-600 text-[10px] font-mono font-semibold"
            >
              ПДК_мр = {fmtNum(section5.pdkDominant, 3)} мг/м³
            </text>

            {/* Линия фона C_ф */}
            <line
              x1={plPad.left}
              y1={fonLineY}
              x2={plW - plPad.right}
              y2={fonLineY}
              stroke="#94a3b8"
              strokeWidth={1}
              strokeDasharray="3 3"
            />

            {/* Площадь и кривая C_x */}
            <path d={axialAreaPath} fill="rgba(2, 132, 199, 0.10)" />
            <path d={axialPath} fill="none" stroke="#0284c7" strokeWidth={2.4} />

            {/* Маркер максимума (X_м, C_м + C_ф) */}
            <line
              x1={xmPlotX}
              y1={xmPlotY}
              x2={xmPlotX}
              y2={plH - plPad.bottom}
              stroke="#0f766e"
              strokeWidth={1.1}
              strokeDasharray="3 3"
            />
            <circle cx={xmPlotX} cy={xmPlotY} r={4.5} fill="#0f766e" stroke="#fff" strokeWidth={1.5} />
            <text
              x={xmPlotX + 6}
              y={Math.max(xmPlotY - 6, plPad.top + 10)}
              className="fill-teal-800 text-[10px] font-mono font-semibold"
            >
              X_м={fmtNum(section5.Xm, 0)}м
            </text>

            {/* Маркер расчетной точки (X, Y) */}
            <line
              x1={targetXPlot}
              y1={targetCxPlotY}
              x2={targetXPlot}
              y2={plH - plPad.bottom}
              stroke="#d97706"
              strokeWidth={1.2}
              strokeDasharray="3 2"
            />
            <circle
              cx={targetXPlot}
              cy={targetCxPlotY}
              r={4}
              fill="#f59e0b"
              stroke="#fff"
              strokeWidth={1.5}
            />
            <circle
              cx={targetXPlot}
              cy={targetCyPlotY}
              r={5}
              fill={section5.isPointCompliant ? '#059669' : '#dc2626'}
              stroke="#fff"
              strokeWidth={1.8}
            />
            <text
              x={Math.min(targetXPlot + 7, plW - 125)}
              y={targetCyPlotY - 6}
              className="fill-slate-900 text-[10px] font-mono font-semibold"
            >
              Точка (X={input.pointX}; Y={input.pointY})
            </text>

            {/* Интерактивный зонд */}
            {probedPt && (
              <g>
                <line
                  x1={mapDistX(probedPt.x)}
                  y1={plPad.top}
                  x2={mapDistX(probedPt.x)}
                  y2={plH - plPad.bottom}
                  stroke="#334155"
                  strokeWidth={1}
                  strokeDasharray="2 2"
                />
                <circle
                  cx={mapDistX(probedPt.x)}
                  cy={mapConcY(probedPt.cx + section5.cFonDominant)}
                  r={4.5}
                  fill="#0f172a"
                  stroke="#fff"
                  strokeWidth={1.5}
                />
              </g>
            )}

            {/* Невидимые зоны наведения */}
            {section5.axialCurve.map((pt, idx) => (
              <rect
                key={pt.x}
                x={mapDistX(pt.x) - plPlotW / section5.axialCurve.length / 2}
                y={plPad.top}
                width={plPlotW / section5.axialCurve.length + 1}
                height={plPlotH}
                fill="transparent"
                onMouseEnter={() => setHoveredAxialIdx(idx)}
                onMouseLeave={() => setHoveredAxialIdx(null)}
              />
            ))}

            {/* Подписи осей */}
            <text
              x={plPad.left + plPlotW / 2}
              y={plH - 8}
              textAnchor="middle"
              className="fill-slate-700 text-[11px] font-medium"
            >
              Расстояние от дымовой трубы X, м
            </text>
            <text
              x={15}
              y={plPad.top + plPlotH / 2}
              textAnchor="middle"
              transform={`rotate(-90 15 ${plPad.top + plPlotH / 2})`}
              className="fill-slate-700 text-[11px] font-medium"
            >
              Концентрация C, мг/м³
            </text>
          </svg>
        </section>

        {/* График 4: Поперечное сечение C_y(Y) на расстоянии X */}
        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Поперечный профиль факела C<sub>y</sub>(Y) + C<sub>ф</sub> на X = {input.pointX} м
            </h3>
            <p className="text-xs text-slate-500">
              S<sub>2</sub>(Y={input.pointY} м) = {fmtNum(section5.S2, 4)} · C<sub>действ</sub> ={' '}
              <strong className={section5.isPointCompliant ? 'text-emerald-700' : 'text-red-600'}>
                {fmtNum(section5.cEffectivePoint, 4)} мг/м³
              </strong>
            </p>
          </div>

          <svg viewBox={`0 0 ${trW} ${trH}`} className="w-full h-auto select-none flex-1">
            {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
              const val = maxCyAxis * frac;
              const y = mapCyVal(val);
              return (
                <g key={frac}>
                  <line
                    x1={trPad.left}
                    y1={y}
                    x2={trW - trPad.right}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeDasharray={frac === 0 ? undefined : '3 3'}
                  />
                  <text
                    x={trPad.left - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-500 text-[10px] font-mono"
                  >
                    {fmtNum(val, 3)}
                  </text>
                </g>
              );
            })}

            {/* Центральная ось Y = 0 */}
            <line
              x1={mapYPos(0)}
              y1={trPad.top}
              x2={mapYPos(0)}
              y2={trH - trPad.bottom}
              stroke="#cbd5e1"
              strokeDasharray="3 3"
            />

            {/* Линия ПДК */}
            <line
              x1={trPad.left}
              y1={mapCyVal(section5.pdkDominant)}
              x2={trW - trPad.right}
              y2={mapCyVal(section5.pdkDominant)}
              stroke="#dc2626"
              strokeWidth={1.4}
              strokeDasharray="5 3"
            />

            {/* Оси */}
            <line
              x1={trPad.left}
              y1={trPad.top}
              x2={trPad.left}
              y2={trH - trPad.bottom}
              stroke="#64748b"
              strokeWidth={1.2}
            />
            <line
              x1={trPad.left}
              y1={trH - trPad.bottom}
              x2={trW - trPad.right}
              y2={trH - trPad.bottom}
              stroke="#64748b"
              strokeWidth={1.2}
            />

            {/* Кривая C_y */}
            <path d={transversePath} fill="none" stroke="#0f766e" strokeWidth={2.4} />

            {/* Точка Y */}
            <line
              x1={mapYPos(input.pointY)}
              y1={mapCyVal(section5.cEffectivePoint)}
              x2={mapYPos(input.pointY)}
              y2={trH - trPad.bottom}
              stroke="#059669"
              strokeWidth={1.2}
              strokeDasharray="3 2"
            />
            <circle
              cx={mapYPos(input.pointY)}
              cy={mapCyVal(section5.cEffectivePoint)}
              r={5}
              fill={section5.isPointCompliant ? '#059669' : '#dc2626'}
              stroke="#fff"
              strokeWidth={1.8}
            />

            {/* Подписи X-оси (Y в метрах) */}
            {[minYVal, Math.round(minYVal / 2), 0, Math.round(maxYVal / 2), maxYVal].map((yv) => (
              <text
                key={yv}
                x={mapYPos(yv)}
                y={trH - trPad.bottom + 15}
                textAnchor="middle"
                className="fill-slate-500 text-[10px] font-mono"
              >
                {yv}
              </text>
            ))}

            <text
              x={trPad.left + trPlotW / 2}
              y={trH - 6}
              textAnchor="middle"
              className="fill-slate-700 text-[11px] font-medium"
            >
              Поперечное смещение от оси факела Y, м
            </text>
          </svg>
        </section>
      </div>
    </div>
  );
};
