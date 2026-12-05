import React from 'react';
import { CourseworkCalculationResult, fmtNum } from '../utils/calculations';
import {
  getDamageComparisonSvgString,
  getKno2GraphSvgString,
  getPlumeAxialSvgString,
  getPlumeTransverseSvgString,
  getSzzPlanSvgString,
  getTechSchemeSvgString,
  getWindRoseSvgString,
} from '../utils/drawingSvgs';

/* ============================================================================
 * 1. КОМПОНЕНТЫ МАТЕМАТИЧЕСКИХ УРАВНЕНИЙ (ОФОРМЛЕНИЕ ПО ГОСТ 7.32-2017)
 * ============================================================================ */

export const Frac: React.FC<{ num: React.ReactNode; den: React.ReactNode }> = ({ num, den }) => (
  <span className="inline-flex flex-col items-center align-middle mx-1 leading-tight">
    <span className="px-1.5 pb-0.5 border-b border-slate-900 text-center whitespace-nowrap">
      {num}
    </span>
    <span className="px-1.5 pt-0.5 text-center whitespace-nowrap">{den}</span>
  </span>
);

export const Radical: React.FC<{ index?: React.ReactNode; children: React.ReactNode }> = ({
  index,
  children,
}) => (
  <span className="inline-flex items-baseline align-middle mx-0.5">
    {index && <sup className="text-[10px] -mr-0.5 font-normal">{index}</sup>}
    <span className="text-base leading-none select-none font-serif">√</span>
    <span className="border-t border-slate-900 px-1 pt-0.5">{children}</span>
  </span>
);

export const SumSign: React.FC<{ from?: React.ReactNode; to?: React.ReactNode }> = ({
  from = 'i=1',
  to = 'n',
}) => (
  <span className="inline-flex flex-col items-center align-middle mx-1 leading-none">
    <span className="text-[10px]">{to}</span>
    <span className="text-lg font-serif leading-none">∑</span>
    <span className="text-[10px]">{from}</span>
  </span>
);

export interface EquationCardProps {
  eqNo: string;
  title?: string;
  source?: string;
  symbolicEquation: React.ReactNode;
  substitutionEquation?: React.ReactNode;
  legend?: React.ReactNode[];
  note?: React.ReactNode;
}

export const GostEquationBlock: React.FC<EquationCardProps> = ({
  eqNo,
  title,
  source,
  symbolicEquation,
  substitutionEquation,
  legend,
  note,
}) => (
  <div className="my-3 border border-slate-200/90 rounded-lg bg-slate-50/50 px-4 py-3 space-y-2 break-inside-avoid">
    {(title || source) && (
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
        {title && <span className="font-semibold text-slate-900">{title}</span>}
        {source && <span className="text-[11px] text-slate-500">{source}</span>}
      </div>
    )}

    {/* Символьное уравнение по ГОСТ с номером справа */}
    <div className="bg-white border border-slate-200 rounded px-3 py-2.5 flex items-center justify-between gap-3 overflow-x-auto">
      <div
        className="flex-1 text-center text-[15px] text-slate-950 whitespace-nowrap"
        style={{ fontFamily: '"Cambria Math", "Times New Roman", Times, serif' }}
      >
        {symbolicEquation}
      </div>
      <div
        className="shrink-0 text-sm font-semibold text-slate-700"
        style={{ fontFamily: '"Times New Roman", Times, serif' }}
      >
        ({eqNo})
      </div>
    </div>

    {/* Расшифровка символов («где ...») */}
    {legend && legend.length > 0 && (
      <div className="text-xs text-slate-700 space-y-0.5 pl-2.5 border-l-2 border-slate-300 leading-relaxed">
        {legend.map((item, idx) => (
          <div key={idx}>{item}</div>
        ))}
      </div>
    )}

    {/* Численная подстановка в виде уравнения */}
    {substitutionEquation && (
      <div className="bg-white/90 border border-slate-200/80 rounded px-3 py-2 overflow-x-auto">
        <div
          className="text-center text-[14.5px] text-slate-950 whitespace-nowrap"
          style={{ fontFamily: '"Cambria Math", "Times New Roman", Times, serif' }}
        >
          {substitutionEquation}
        </div>
      </div>
    )}

    {note && <div className="text-xs text-slate-600 pt-0.5">{note}</div>}
  </div>
);

/* ============================================================================
 * 2. ИНЖЕНЕРНЫЕ ЧЕРТЕЖИ И ГРАФИКИ ДЛЯ ПОЯСНИТЕЛЬНОЙ ЗАПИСКИ (ГОСТ 7.32-2017)
 * ============================================================================ */

interface DrawingProps {
  result: CourseworkCalculationResult;
}

/**
 * Рисунок 2.1 — Чертеж розы ветров района строительства
 */
export const Drawing2_1_WindRose: React.FC<DrawingProps> = ({ result }) => {
  const svg = getWindRoseSvgString(result);
  return (
    <figure className="my-4 border border-slate-800 bg-white p-3 break-inside-avoid shadow-sm">
      <div className="w-full h-auto overflow-x-auto" dangerouslySetInnerHTML={{ __html: svg }} />
      <figcaption className="text-center text-xs font-medium text-slate-800 mt-2">
        Рисунок 2.1 — Климатическая роза ветров по 8 румбам для района строительства ({result.input.cityName})
      </figcaption>
    </figure>
  );
};

/**
 * Рисунок 3.1 — Принципиальная технологическая схема тракта дымоудаления и газоочистки котельной
 */
export const Drawing3_1_TechScheme: React.FC<DrawingProps> = ({ result }) => {
  const svg = getTechSchemeSvgString(result);
  return (
    <figure className="my-4 border border-slate-800 bg-white p-3 break-inside-avoid shadow-sm">
      <div className="w-full h-auto overflow-x-auto" dangerouslySetInnerHTML={{ __html: svg }} />
      <figcaption className="text-center text-xs font-medium text-slate-800 mt-2">
        Рисунок 3.1 — Принципиальная расчетно-технологическая схема котельной установки, золоуловителя (
        {result.input.ashCollectorName}) и дымовой трубы
      </figcaption>
    </figure>
  );
};

/**
 * Рисунок 3.2 — График определения K_NO2 от тепловой мощности Q_p (к рис. 6.2 Хрусталева Б.М.)
 */
export const Drawing3_2_Kno2Graph: React.FC<DrawingProps> = ({ result }) => {
  const svg = getKno2GraphSvgString(result);
  return (
    <figure className="my-4 border border-slate-800 bg-white p-3 break-inside-avoid shadow-sm">
      <div className="w-full h-auto overflow-x-auto" dangerouslySetInnerHTML={{ __html: svg }} />
      <figcaption className="text-center text-xs font-medium text-slate-800 mt-2">
        Рисунок 3.2 — Определение удельного выброса оксидов азота K<sub>NO2</sub> ={' '}
        {fmtNum(result.section3.effectiveKno2, 3)} кг/ГДж при тепловой мощности Q<sub>p</sub> ={' '}
        {fmtNum(result.section3.QpMw, 2)} МВт (кривая №{result.input.no2CurveGroup} по рис. 6.2 Хрусталева Б.М.)
      </figcaption>
    </figure>
  );
};

/**
 * Рисунок 5.1 — Чертеж (генеральный план) санитарно-защитной зоны (СЗЗ) по 8 румбам розы ветров
 */
export const Drawing5_1_SzzPlan: React.FC<DrawingProps> = ({ result }) => {
  const svg = getSzzPlanSvgString(result);
  return (
    <figure className="my-4 border border-slate-800 bg-white p-3 break-inside-avoid shadow-sm">
      <div className="w-full h-auto overflow-x-auto" dangerouslySetInnerHTML={{ __html: svg }} />
      <figcaption className="text-center text-xs font-medium text-slate-800 mt-2">
        Рисунок 5.1 — Чертеж скорректированной санитарно-защитной зоны (СЗЗ) проектируемого объекта по 8 румбам розы
        ветров ({result.input.cityName})
      </figcaption>
    </figure>
  );
};

/**
 * Рисунок 5.2 — Схема рассеивания факела выбросов из дымовой трубы и эпюра приземной концентрации C_x(X) + C_ф
 */
export const Drawing5_2_PlumeAxial: React.FC<DrawingProps> = ({ result }) => {
  const svg = getPlumeAxialSvgString(result);
  return (
    <figure className="my-4 border border-slate-800 bg-white p-3 break-inside-avoid shadow-sm">
      <div className="w-full h-auto overflow-x-auto" dangerouslySetInnerHTML={{ __html: svg }} />
      <figcaption className="text-center text-xs font-medium text-slate-800 mt-2">
        Рисунок 5.2 — Схема рассеивания факела выбросов из дымовой трубы (H = {fmtNum(result.input.H, 0)} м) и график
        приземной концентрации доминирующего вещества ({result.section4.dominantPollutant.shortName}) по оси факела
      </figcaption>
    </figure>
  );
};

/**
 * Рисунок 5.3 — Поперечный профиль концентрации C_y(Y) + C_ф и план расположения расчетной точки (X; Y)
 */
export const Drawing5_3_PlumeTransverse: React.FC<DrawingProps> = ({ result }) => {
  const svg = getPlumeTransverseSvgString(result);
  return (
    <figure className="my-4 border border-slate-800 bg-white p-3 break-inside-avoid shadow-sm">
      <div className="w-full h-auto overflow-x-auto" dangerouslySetInnerHTML={{ __html: svg }} />
      <figcaption className="text-center text-xs font-medium text-slate-800 mt-2">
        Рисунок 5.3 — Поперечный профиль концентрации C<sub>y</sub>(Y) + C<sub>ф</sub> и ситуационный план расположения
        расчетной точки (X = {result.input.pointX} м; Y = {result.input.pointY} м) относительно источника выброса
      </figcaption>
    </figure>
  );
};

/**
 * Рисунок 6.1 — Диаграмма сравнения возможного (η_з=0) и фактического (с очисткой) экономического ущерба
 */
export const Drawing6_1_DamageComparison: React.FC<DrawingProps> = ({ result }) => {
  const svg = getDamageComparisonSvgString(result);
  return (
    <figure className="my-4 border border-slate-800 bg-white p-3 break-inside-avoid shadow-sm">
      <div className="w-full h-auto overflow-x-auto" dangerouslySetInnerHTML={{ __html: svg }} />
      <figcaption className="text-center text-xs font-medium text-slate-800 mt-2">
        Рисунок 6.1 — Диаграмма снижения полного экономического ущерба от загрязнения атмосферы при установке
        золоуловителя ({result.input.ashCollectorName}, η<sub>з</sub> = {fmtNum(result.input.etaZ, 2)})
      </figcaption>
    </figure>
  );
};
