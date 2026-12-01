import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  HelpCircle,
} from 'lucide-react';
import { CourseworkCalculationResult, fmtNum } from '../utils/calculations';

interface CalculationSummaryProps {
  result: CourseworkCalculationResult;
  onApplyEta: (eta: number) => void;
  onSwitchToReport: () => void;
  onSwitchToCharts: () => void;
  onSwitchToFaq: () => void;
}

export const CalculationSummary: React.FC<CalculationSummaryProps> = ({
  result,
  onApplyEta,
  onSwitchToReport,
  onSwitchToCharts,
  onSwitchToFaq,
}) => {
  const { input, section3, section4, section5, section6, section7, etaComparison } = result;
  const ashRow = section4.pollutants.find((p) => p.id === 'ash')!;
  const so2Row = section4.pollutants.find((p) => p.id === 'so2')!;
  const coRow = section4.pollutants.find((p) => p.id === 'co')!;
  const no2Row = section4.pollutants.find((p) => p.id === 'no2')!;
  const sumRow = section4.pollutants.find((p) => p.id === 'summation')!;

  const ashEcon = section6.rows.find((r) => r.id === 'ash')!;
  const so2Econ = section6.rows.find((r) => r.id === 'so2')!;
  const coEcon = section6.rows.find((r) => r.id === 'co')!;
  const no2Econ = section6.rows.find((r) => r.id === 'no2')!;

  return (
    <div className="space-y-6">
      {/* Ключевые показатели (KPI Strip) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-1.5">
          <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
            Суммарный выброс ЗВ (Разд. 3)
          </div>
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-950">
              {fmtNum(section3.totalMGs, 2)}
            </span>
            <span className="text-xs font-mono text-slate-500 whitespace-nowrap">г/с</span>
          </div>
          <div className="text-xs text-slate-600 font-mono tabular-nums">
            {fmtNum(section3.totalMTonsYear, 2)} т/год · B<sub>с</sub> = {fmtNum(section3.BsGs, 2)} г/с
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-1.5">
          <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
            Категория и СЗЗ (Разд. 5)
          </div>
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-950 whitespace-nowrap">
              Кат. {section5.kopCategory}
            </span>
            <span className="text-xs font-mono text-slate-500 whitespace-nowrap">
              · l₀ = {section5.szzBaseL0} м
            </span>
          </div>
          <div className="text-xs text-slate-600 font-mono tabular-nums">
            КОП = {fmtNum(section5.kopTotal, 1)} · Q<sub>p</sub> = {fmtNum(section3.QpKw, 0)} кВт
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-1.5">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Точка ({input.pointX}; {input.pointY}) ОНД-86
            </span>
            {section5.isPointCompliant ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            )}
          </div>
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span
              className={`text-2xl font-bold font-mono tabular-nums ${
                section5.isPointCompliant ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {fmtNum(section5.cEffectivePoint, 4)}
            </span>
            <span className="text-xs font-mono text-slate-500 whitespace-nowrap">мг/м³</span>
          </div>
          <div className="text-xs text-slate-600 font-mono tabular-nums">
            ПДК<sub>мр</sub> = {fmtNum(section5.pdkDominant, 3)} · X<sub>м</sub> = {fmtNum(section5.Xm, 0)} м
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-1.5">
          <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
            Чистый эффект Э<sub>х</sub> (Разд. 6–7)
          </div>
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span
              className={`text-2xl font-bold font-mono tabular-nums ${
                section7.isEconomicallyEffective ? 'text-sky-800' : 'text-amber-700'
              }`}
            >
              {fmtNum(section7.netEconomicEfficiencyEx, 0)}
            </span>
            <span className="text-xs font-mono text-slate-500 whitespace-nowrap">у.е./год</span>
          </div>
          <div className="text-xs text-slate-600 font-mono tabular-nums">
            У<sub>пред</sub> = {fmtNum(section6.preventedDamageTotal, 0)} · З<sub>тек</sub> ={' '}
            {fmtNum(section7.totalCurrentCostsZtek, 0)}
          </div>
        </div>
      </div>

      {/* РАЗДЕЛ 3: ПОДРОБНЫЕ ПОШАГОВЫЕ ВЫЧИСЛЕНИЯ ВЫБРОСОВ ЗВ */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-950">
              Раздел 3 — Подробный пошаговый расчет выбросов загрязняющих веществ при сжигании топлива
            </h2>
            <p className="text-xs text-slate-500">
              Источник методики: «Теплоснабжение и вентиляция. Курсовое и дипломное проектирование» под ред. проф. Б. М. Хрусталева (М.: АСВ, 2005), Глава VI, п. 6.3.1, с. 474–481
            </p>
          </div>
          <button
            type="button"
            onClick={onSwitchToFaq}
            className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-800"
          >
            <HelpCircle className="w-3.5 h-3.5" /> Инструкция и Вопрос-Ответ
          </button>
        </div>

        <div className="p-5 space-y-4">
          <DetailedCalcCard
            number="3.0"
            title="Пересчет годового расхода топлива в секундный и часовой расход"
            source="Методические указания БНТУ к разд. 3; Хрусталев Б.М., гл. VI, с. 474"
            formula="B_с = (B_т · 10⁶) / (τ · 3600) [г/с] ;  B_ч = (B_т · 10³) / τ [кг/ч] ;  k_пер = (τ · 3600) / 10⁶ [т·с/(год·г)]"
            letters={[
              `B_т = ${fmtNum(input.BtYearTons, 0)} т/год — годовой расход топлива котельной (по заданию на проектирование, табл. 1.1)`,
              `τ = ${fmtNum(input.tauHours, 0)} ч/год — годовой фонд рабочего времени котельной (по заданию на проектирование, табл. 1.1)`,
              `10⁶ — коэффициент перевода тонн в граммы (1 т = 10³ кг = 10⁶ г); 3600 — число секунд в одном часе`,
              `k_пер = (${fmtNum(input.tauHours, 0)} · 3600) / 10⁶ = ${fmtNum((input.tauHours * 3600) / 1e6, 4)} — коэффициент пересчета выброса из г/с в т/год`,
            ]}
            calculation={`B_с = (${fmtNum(input.BtYearTons, 0)} · 1 000 000) / (${fmtNum(input.tauHours, 0)} · 3600) = ${fmtNum(input.BtYearTons * 1e6, 0)} / ${fmtNum(input.tauHours * 3600, 0)} = ${fmtNum(section3.BsGs, 4)} ≈ ${fmtNum(section3.BsGs, 2)} г/с (${fmtNum(section3.BsKgs, 5)} кг/с; B_ч = ${fmtNum(section3.BhKgh, 2)} кг/ч)`}
            result={`B_с = ${fmtNum(section3.BsGs, 2)} г/с (${fmtNum(section3.BhKgh, 2)} кг/ч)`}
          />

          <DetailedCalcCard
            number="3.1"
            title="Выброс твердых частиц (летучей золы) M_тв"
            source="Хрусталев Б.М., гл. VI, п. 6.3.1, с. 474, формула (6.12); Табл. 6.12 (с. 475), Табл. 6.13 (с. 478), Табл. 6.10 (с. 471)"
            formula="M_тв = B_с · A^p · f · (1 − η_з) [г/с] ;  M'_тв = M_тв · τ · 3600 · 10⁻⁶ [т/год]"
            letters={[
              `B_с = ${fmtNum(section3.BsGs, 2)} г/с — секундный расход сжигаемого топлива (из п. 3.0)`,
              `A^p = ${fmtNum(input.Ap, 1)} % — зольность рабочего топлива для «${input.fuelName}» (Хрусталев Б.М., Таблица 6.12, с. 475–477)`,
              `f = ${fmtNum(input.fAsh, 4)} — коэффициент, учитывающий долю золы, уносимой дымовыми газами из топки «${input.furnaceName}» (Хрусталев Б.М., Таблицы 6.13 и 6.14, с. 478–479, значение в таблице уменьшено в 100 раз)`,
              `η_з = ${fmtNum(input.etaZ, 2)} — степень очистки дымовых газов в золоуловителе «${input.ashCollectorName}» в долях единицы (Хрусталев Б.М., Таблица 6.10, с. 471 / по заданию)`,
            ]}
            calculation={`1) С учетом золоуловителя (при η_з = ${fmtNum(input.etaZ, 2)}): M_тв = ${fmtNum(section3.BsGs, 2)} · ${fmtNum(input.Ap, 1)} · ${fmtNum(input.fAsh, 4)} · (1 − ${fmtNum(input.etaZ, 2)}) = ${fmtNum(section3.mAshUnpurifiedGs, 4)} · ${fmtNum(1 - input.etaZ, 2)} = ${fmtNum(section3.mAshGs, 4)} ≈ ${fmtNum(section3.mAshGs, 2)} г/с; валовой выброс M'_тв = ${fmtNum(section3.mAshGs, 4)} · ${fmtNum((input.tauHours * 3600) / 1e6, 2)} = ${fmtNum(section3.mAshTonsYear, 2)} т/год.\n2) Без золоуловителя (при η_з = 0): M_тв,0 = ${fmtNum(section3.BsGs, 2)} · ${fmtNum(input.Ap, 1)} · ${fmtNum(input.fAsh, 4)} · (1 − 0) = ${fmtNum(section3.mAshUnpurifiedGs, 2)} г/с (${fmtNum(section3.mAshUnpurifiedTonsYear, 2)} т/год).\n3) Справочно при η_з = 0,98: M_тв(0,98) = ${fmtNum(section3.mAshUnpurifiedGs, 4)} · 0,02 = ${fmtNum(etaComparison.eta098.mAshGs, 2)} г/с (${fmtNum(etaComparison.eta098.mAshTonsYear, 2)} т/год).`}
            result={`M_тв = ${fmtNum(section3.mAshGs, 2)} г/с (${fmtNum(section3.mAshTonsYear, 2)} т/год)`}
          />

          <DetailedCalcCard
            number="3.2"
            title="Выброс диоксида серы (сернистого ангидрида SO₂) M_SO2"
            source="Хрусталев Б.М., гл. VI, п. 6.3.1, с. 478, формула (6.15); Табл. 6.12 (с. 475)"
            formula="M_SO2 = 0,02 · B_с · S^p · (1 − η'_SO2) · (1 − η''_SO2) [г/с] ;  M'_SO2 = M_SO2 · τ · 3600 · 10⁻⁶ [т/год]"
            letters={[
              `0,02 — стехиометрический коэффициент пересчета серы топлива в диоксид серы SO₂ (отношение молярных масс μ_SO2 / (100 · μ_S) = 64 / (100 · 32) = 0,02)`,
              `B_с = ${fmtNum(section3.BsGs, 2)} г/с — секундный расход топлива`,
              `S^p = ${fmtNum(input.Sp, 2)} % — содержание серы в рабочем топливе «${input.fuelName}» (Хрусталев Б.М., Таблица 6.12, с. 475–477)`,
              `η'_SO2 = ${fmtNum(input.etaSO2Primary, 2)} — доля оксидов серы, связываемых летучей золой в газоходах котла (по Хрусталеву Б.М., с. 478: для углей 0,10–0,20; для мазута 0,02; для газа 0)`,
              `η''_SO2 = ${fmtNum(input.etaSO2Secondary, 2)} — доля оксидов серы, улавливаемых в золоуловителе попутно с твердыми частицами (для сухих золоуловителей η''_SO2 = 0; для мокрых аппаратов по с. 478)`,
            ]}
            calculation={`M_SO2 = 0,02 · ${fmtNum(section3.BsGs, 2)} · ${fmtNum(input.Sp, 2)} · (1 − ${fmtNum(input.etaSO2Primary, 2)}) · (1 − ${fmtNum(input.etaSO2Secondary, 2)}) = ${fmtNum(0.02 * section3.BsGs * input.Sp, 4)} · ${fmtNum(1 - input.etaSO2Primary, 2)} · ${fmtNum(1 - input.etaSO2Secondary, 2)} = ${fmtNum(section3.mSo2Gs, 4)} ≈ ${fmtNum(section3.mSo2Gs, 2)} г/с; валовой выброс M'_SO2 = ${fmtNum(section3.mSo2Gs, 4)} · ${fmtNum((input.tauHours * 3600) / 1e6, 2)} = ${fmtNum(section3.mSo2TonsYear, 2)} т/год`}
            result={`M_SO2 = ${fmtNum(section3.mSo2Gs, 2)} г/с (${fmtNum(section3.mSo2TonsYear, 2)} т/год)`}
          />

          <DetailedCalcCard
            number="3.3"
            title="Выброс оксида углерода (угарного газа CO) C_CO и M_CO"
            source="Хрусталев Б.М., гл. VI, п. 6.3.1, с. 479, формулы (6.16) и (6.17); Табл. 6.12 (с. 475), Табл. 6.14 (с. 479)"
            formula="C_CO = q_3 · R · Q_н^p [кг/т или г/кг] ;  M_CO = 0,001 · B_с · C_CO · (1 − q_4 / 100) [г/с]"
            letters={[
              `q_3 = ${fmtNum(input.q3, 2)} % — потери теплоты вследствие химической неполноты сгорания топлива для топки «${input.furnaceName}» (Хрусталев Б.М., Таблица 6.14, с. 479)`,
              `R = ${fmtNum(input.Rco, 2)} — коэффициент, учитывающий долю потери теплоты q_3, обусловленную наличием в продуктах неполного сгорания оксида углерода (Хрусталев Б.М., с. 479: для твердого топлива R = 1,0; для мазута R = 0,65; для газа R = 0,5)`,
              `Q_н^p = ${fmtNum(input.Qn, 2)} МДж/кг — низшая теплота сгорания рабочего топлива «${input.fuelName}» (Хрусталев Б.М., Таблица 6.12, с. 475)`,
              `q_4 = ${fmtNum(input.q4, 2)} % — потери теплоты вследствие механической неполноты сгорания топлива (Хрусталев Б.М., Таблица 6.14, с. 479)`,
              `0,001 — коэффициент согласования размерностей (перевод г/кг в г/г)`,
            ]}
            calculation={`1) Выход оксида углерода на единицу топлива: C_CO = ${fmtNum(input.q3, 2)} · ${fmtNum(input.Rco, 2)} · ${fmtNum(input.Qn, 2)} = ${fmtNum(section3.cCoKgTon, 2)} кг/т (г/кг).\n2) Массовый выброс оксида углерода: M_CO = 0,001 · ${fmtNum(section3.BsGs, 2)} · ${fmtNum(section3.cCoKgTon, 2)} · (1 − ${fmtNum(input.q4, 2)} / 100) = ${fmtNum(0.001 * section3.BsGs * section3.cCoKgTon, 4)} · ${fmtNum(1 - input.q4 / 100, 4)} = ${fmtNum(section3.mCoGs, 4)} ≈ ${fmtNum(section3.mCoGs, 2)} г/с.\n3) Валовой годовой выброс: M'_CO = ${fmtNum(section3.mCoGs, 4)} · ${fmtNum((input.tauHours * 3600) / 1e6, 2)} = ${fmtNum(section3.mCoTonsYear, 2)} т/год.`}
            result={`C_CO = ${fmtNum(section3.cCoKgTon, 2)} кг/т ;  M_CO = ${fmtNum(section3.mCoGs, 2)} г/с (${fmtNum(section3.mCoTonsYear, 2)} т/год)`}
          />

          <DetailedCalcCard
            number="3.4"
            title="Тепловая мощность топки Q_p и выброс диоксида азота (NO₂) M_NO2"
            source="Хрусталев Б.М., гл. VI, п. 6.3.1, с. 480–481, формула (6.18) и график Рис. 6.2 (с. 480)"
            formula="Q_p = (Q_н^p · 10³ · B_т · 10³) / (3600 · τ) [кВт] ;  M_NO2 = 0,001 · B_с · Q_н^p · K_NO2 · (1 − β) [г/с]"
            letters={[
              `Q_н^p = ${fmtNum(input.Qn, 2)} МДж/кг — низшая теплота сгорания топлива (Табл. 6.12, с. 475); 10³ — перевод МДж в кДж`,
              `B_т = ${fmtNum(input.BtYearTons, 0)} т/год — годовой расход топлива; 10³ — перевод тонн в килограммы`,
              `τ = ${fmtNum(input.tauHours, 0)} ч/год — годовой фонд рабочего времени; 3600 — число секунд в часе`,
              `K_NO2 = ${fmtNum(section3.effectiveKno2, 3)} кг/ГДж — удельный выброс оксидов азота на 1 ГДж тепла, определяемый по графику на Рис. 6.2 (Хрусталев Б.М., с. 480, кривая №${input.no2CurveGroup}) в зависимости от тепловой мощности Q_p = ${fmtNum(section3.QpMw, 3)} МВт`,
              `β = ${fmtNum(input.betaNo2, 2)} — степень снижения выбросов NO₂ в результате применения технических решений (при отсутствии специальных горелок/рециркуляции β = 0)`,
            ]}
            calculation={`1) Тепловая мощность топки: Q_p = (${fmtNum(input.Qn, 2)} · 10³ · ${fmtNum(input.BtYearTons, 0)} · 10³) / (3600 · ${fmtNum(input.tauHours, 0)}) = ${fmtNum(section3.QpKw, 2)} ≈ ${fmtNum(section3.QpKw, 0)} кВт = ${fmtNum(section3.QpMw, 3)} МВт.\n2) По графику Рис. 6.2 (с. 480) для кривой №${input.no2CurveGroup} при Q_p = ${fmtNum(section3.QpMw, 2)} МВт находим K_NO2 = ${fmtNum(section3.effectiveKno2, 3)} кг/ГДж.\n3) Массовый выброс NO₂: M_NO2 = 0,001 · ${fmtNum(section3.BsGs, 2)} · ${fmtNum(input.Qn, 2)} · ${fmtNum(section3.effectiveKno2, 3)} · (1 − ${fmtNum(input.betaNo2, 2)}) = ${fmtNum(section3.mNo2Gs, 4)} ≈ ${fmtNum(section3.mNo2Gs, 2)} г/с.\n4) Валовой годовой выброс: M'_NO2 = ${fmtNum(section3.mNo2Gs, 4)} · ${fmtNum((input.tauHours * 3600) / 1e6, 2)} = ${fmtNum(section3.mNo2TonsYear, 2)} т/год.`}
            result={`Q_p = ${fmtNum(section3.QpKw, 0)} кВт ;  K_NO2 = ${fmtNum(section3.effectiveKno2, 3)} кг/ГДж ;  M_NO2 = ${fmtNum(section3.mNo2Gs, 2)} г/с (${fmtNum(section3.mNo2TonsYear, 2)} т/год)`}
          />
        </div>
      </section>

      {/* РАЗДЕЛ 4: ПОДРОБНЫЙ РАСЧЕТ АНАЛИЗА ВЫБРОСОВ, ГРУППЫ СУММАЦИИ, ДОМИНИРУЮЩЕГО ЗВ И НДВ */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-950">
              Раздел 4 — Подробный анализ выбросов, группы суммации, доминирующего вещества и расчет НДВ
            </h2>
            <p className="text-xs text-slate-500">
              Источник: Хрусталев Б.М., Глава VI, п. 6.4.1–6.4.2, с. 495–500, формулы (6.56)–(6.64), Табл. 6.15, Прил. 6.3 и 6.4
            </p>
          </div>
          <button
            type="button"
            onClick={onSwitchToReport}
            className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-800"
          >
            Текст пояснительной записки <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <DetailedCalcCard
            number="4.1.1"
            title="Объемный расход дымовых газов L_д и концентрации веществ C_i на выходе из трубы"
            source="Хрусталев Б.М., гл. VI, п. 6.4.1, с. 496, формулы (6.56) и (6.57); Табл. 6.12 и 6.14"
            formula="T_д = 273 + t_д [К] ;  L_д = α · L_г^0 · (T_д / (273 + t_н.у.)) · B_с · 10⁻³ [м³/с] ;  C_i = M_i / L_д [г/м³]"
            letters={[
              `α = ${fmtNum(input.alphaAir, 2)} — коэффициент избытка воздуха в топке «${input.furnaceName}» (Хрусталев Б.М., Таблица 6.14, с. 479)`,
              `L_г^0 = ${fmtNum(input.L0g, 2)} м³/кг — теоретический объем сухих дымовых газов при нормальных условиях для топлива «${input.fuelName}» (Хрусталев Б.М., Таблица 6.12, с. 475–477)`,
              `t_д = ${fmtNum(input.tGas, 1)} °C — температура уходящих дымовых газов на выходе из трубы (по заданию); T_д = 273 + ${fmtNum(input.tGas, 1)} = ${fmtNum(section4.TgasK, 1)} К — абсолютная температура газов`,
              `t_н.у. = 20 °C (273 + 20 = 293 К) — температура нормальных условий (справочно при подстановке t_в = ${fmtNum(input.tAir, 1)} °C знаменатель равен ${fmtNum(273 + input.tAir, 1)} К, L_д(t_в) = ${fmtNum(input.alphaAir * input.L0g * (section4.TgasK / (273 + input.tAir)) * section3.BsKgs, 2)} м³/с)`,
              `B_с · 10⁻³ = ${fmtNum(section3.BsGs, 2)} · 10⁻³ = ${fmtNum(section3.BsKgs, 5)} кг/с — секундный расход топлива в кг/с`,
              `M_i — массовый выброс каждого i-го загрязняющего вещества из Раздела 3, г/с`,
            ]}
            calculation={`1) Объемный расход дымовых газов: L_д = ${fmtNum(input.alphaAir, 2)} · ${fmtNum(input.L0g, 2)} · (${fmtNum(section4.TgasK, 0)} / 293) · ${fmtNum(section3.BsGs, 2)} · 10⁻³ = ${fmtNum(section4.LdM3s, 4)} ≈ ${fmtNum(section4.LdM3s, 2)} м³/с.\n2) Концентрация твердых частиц (золы): C_тв = M_тв / L_д = ${fmtNum(section3.mAshGs, 2)} / ${fmtNum(section4.LdM3s, 2)} = ${fmtNum(ashRow.cExitGm3, 4)} г/м³ (${fmtNum(ashRow.cExitMgm3, 2)} мг/м³).\n3) Концентрация диоксида серы (SO₂): C_SO2 = M_SO2 / L_д = ${fmtNum(section3.mSo2Gs, 2)} / ${fmtNum(section4.LdM3s, 2)} = ${fmtNum(so2Row.cExitGm3, 4)} г/м³ (${fmtNum(so2Row.cExitMgm3, 2)} мг/м³).\n4) Концентрация оксида углерода (CO): C_CO = M_CO / L_д = ${fmtNum(section3.mCoGs, 2)} / ${fmtNum(section4.LdM3s, 2)} = ${fmtNum(coRow.cExitGm3, 4)} г/м³ (${fmtNum(coRow.cExitMgm3, 2)} мг/м³).\n5) Концентрация диоксида азота (NO₂): C_NO2 = M_NO2 / L_д = ${fmtNum(section3.mNo2Gs, 2)} / ${fmtNum(section4.LdM3s, 2)} = ${fmtNum(no2Row.cExitGm3, 4)} г/м³ (${fmtNum(no2Row.cExitMgm3, 2)} мг/м³).`}
            result={`L_д = ${fmtNum(section4.LdM3s, 2)} м³/с ; C_тв = ${fmtNum(ashRow.cExitGm3, 4)} г/м³ ; C_SO2 = ${fmtNum(so2Row.cExitGm3, 4)} г/м³ ; C_CO = ${fmtNum(coRow.cExitGm3, 4)} г/м³ ; C_NO2 = ${fmtNum(no2Row.cExitGm3, 4)} г/м³`}
          />

          <DetailedCalcCard
            number="4.1.2"
            title="Приведенная концентрация C_п и приведенный выброс M_п группы суммации"
            source="Хрусталев Б.М., гл. VI, п. 6.4.1, с. 497, формулы (6.58) и (6.59); Приложение 6.3 (с. 529–533) и Приложение 6.4 (с. 534, группа №7)"
            formula="C_п = C_1 + C_2 · (ПДК_1 / ПДК_2) + ... + C_n · (ПДК_1 / ПДК_n) ;  M_п = M_1 + M_2 · (ПДК_1 / ПДК_2) + ... + M_n · (ПДК_1 / ПДК_n)"
            letters={[
              `C_1 = C_NO2 = ${fmtNum(no2Row.cExitGm3, 4)} г/м³, M_1 = M_NO2 = ${fmtNum(section3.mNo2Gs, 2)} г/с — концентрация и выброс наиболее токсичного вещества группы суммации (диоксида азота NO₂)`,
              `ПДК_1 = ПДК_мр(NO₂) = ${fmtNum(no2Row.pdkMr, 3)} мг/м³ — максимально разовая ПДК диоксида азота (Приложение 6.3, п. 1, с. 529)`,
              `C_2 = C_SO2 = ${fmtNum(so2Row.cExitGm3, 4)} г/м³, M_2 = M_SO2 = ${fmtNum(section3.mSo2Gs, 2)} г/с — концентрация и выброс диоксида серы SO₂`,
              `ПДК_2 = ПДК_мр(SO₂) = ${fmtNum(so2Row.pdkMr, 2)} мг/м³ — максимально разовая ПДК диоксида серы (Приложение 6.3, п. 23, с. 530)`,
              `ПДК_мр(CO) = ${fmtNum(coRow.pdkMr, 1)} мг/м³ — максимально разовая ПДК оксида углерода (Приложение 6.3, п. 29, с. 530; учитывается при включении расширенной группы суммации БНТУ)`,
            ]}
            calculation={`1) Строгая группа суммации №7 по Прил. 6.4 (NO₂ + SO₂):\n   C_п(NO2+SO2) = ${fmtNum(no2Row.cExitGm3, 4)} + ${fmtNum(so2Row.cExitGm3, 4)} · (${fmtNum(no2Row.pdkMr, 3)} / ${fmtNum(so2Row.pdkMr, 2)}) = ${fmtNum(no2Row.cExitGm3, 4)} + ${fmtNum(so2Row.cExitGm3 * (no2Row.pdkMr / so2Row.pdkMr), 4)} = ${fmtNum(section4.strictGroup7.cSummationGm3, 4)} г/м³ (${fmtNum(section4.strictGroup7.cSummationMgm3, 2)} мг/м³);\n   M_п(NO2+SO2) = ${fmtNum(section3.mNo2Gs, 2)} + ${fmtNum(section3.mSo2Gs, 2)} · (${fmtNum(no2Row.pdkMr, 3)} / ${fmtNum(so2Row.pdkMr, 2)}) = ${fmtNum(section3.mNo2Gs, 2)} + ${fmtNum(section3.mSo2Gs * (no2Row.pdkMr / so2Row.pdkMr), 4)} = ${fmtNum(section4.strictGroup7.mSummationGs, 2)} г/с (${fmtNum(section4.strictGroup7.mSummationTonsYear, 2)} т/год).\n2) Расширенный вариант БНТУ (NO₂ + SO₂ + CO):\n   C_п(NO2+SO2+CO) = ${fmtNum(section4.strictGroup7.cSummationGm3, 4)} + ${fmtNum(coRow.cExitGm3, 4)} · (${fmtNum(no2Row.pdkMr, 3)} / ${fmtNum(coRow.pdkMr, 1)}) = ${fmtNum(section4.extendedGroupWithCo.cSummationGm3, 4)} г/м³;\n   M_п(NO2+SO2+CO) = ${fmtNum(section4.strictGroup7.mSummationGs, 2)} + ${fmtNum(section3.mCoGs, 2)} · (${fmtNum(no2Row.pdkMr, 3)} / ${fmtNum(coRow.pdkMr, 1)}) = ${fmtNum(section4.extendedGroupWithCo.mSummationGs, 2)} г/с (${fmtNum(section4.extendedGroupWithCo.mSummationTonsYear, 2)} т/год).`}
            result={`Принято в расчете: C_п = ${fmtNum(section4.cSummationGm3, 4)} г/м³ ;  M_п = ${fmtNum(section4.mSummationGs, 2)} г/с (${fmtNum(section4.mSummationTonsYear, 2)} т/год)`}
          />

          <DetailedCalcCard
            number="4.2"
            title="Диаметр устья дымовой трубы D и определение доминирующего вещества (L_п,i, R_i, П_i)"
            source="Хрусталев Б.М., гл. VI, п. 6.4.1, с. 498–499, формулы (6.60)–(6.63) и Таблица 6.15 (с. 499)"
            formula="D = √((4 · L_д) / (π · w_0)) [м] ;  L_п,i = (10³ · M_i) / ПДК_мр,i [м³/с] ;  R_i = (D / (H + D)) · (C_i / ПДК_мр,i) ;  П_i = L_п,i · R_i [м³/с]"
            letters={[
              `L_д = ${fmtNum(section4.LdM3s, 2)} м³/с — объемный расход дымовых газов (из ф. 6.57)`,
              `w_0 = ${fmtNum(input.w0, 1)} м/с — скорость выхода дымовых газов из устья дымовой трубы (по заданию)`,
              `H = ${fmtNum(input.H, 1)} м — геометрическая высота дымовой трубы (по заданию)`,
              `M_i — массовый выброс i-го вещества, г/с; 10³ — перевод г/с в мг/с`,
              `C_i — концентрация i-го вещества в уходящих газах, г/м³ (в соответствии с Таблицей 6.15 Хрусталева Б.М., с. 499)`,
              `ПДК_мр,i — максимально разовая ПДК i-го вещества в атмосферном воздухе, мг/м³ (Приложение 6.3, с. 529–533)`,
            ]}
            calculation={`1) Диаметр устья трубы: D = √((4 · ${fmtNum(section4.LdM3s, 2)}) / (3,1416 · ${fmtNum(input.w0, 1)})) = √(${fmtNum((4 * section4.LdM3s) / (Math.PI * input.w0), 4)}) = ${fmtNum(section4.D, 2)} м; множитель D / (H + D) = ${fmtNum(section4.D, 2)} / (${fmtNum(input.H, 1)} + ${fmtNum(section4.D, 2)}) = ${fmtNum(section4.D / (input.H + section4.D), 4)}.\n2) Твердые частицы (зола): L_п,тв = (10³ · ${fmtNum(ashRow.mGs, 2)}) / ${fmtNum(ashRow.pdkMr, 2)} = ${fmtNum(ashRow.lAirRequiredM3s, 1)} м³/с; R_тв = (${fmtNum(section4.D, 2)} / (${fmtNum(input.H, 1)} + ${fmtNum(section4.D, 2)})) · (${fmtNum(ashRow.cExitGm3, 4)} / ${fmtNum(ashRow.pdkMr, 2)}) = ${fmtNum(ashRow.rDimensionlessG, 4)}; П_тв = ${fmtNum(ashRow.lAirRequiredM3s, 1)} · ${fmtNum(ashRow.rDimensionlessG, 4)} = ${fmtNum(ashRow.piImpactG, 2)} м³/с.\n3) Диоксид серы (SO₂): L_п,SO2 = (10³ · ${fmtNum(so2Row.mGs, 2)}) / ${fmtNum(so2Row.pdkMr, 2)} = ${fmtNum(so2Row.lAirRequiredM3s, 1)} м³/с; R_SO2 = ${fmtNum(so2Row.rDimensionlessG, 4)}; П_SO2 = ${fmtNum(so2Row.piImpactG, 2)} м³/с.\n4) Оксид углерода (CO): L_п,CO = (10³ · ${fmtNum(coRow.mGs, 2)}) / ${fmtNum(coRow.pdkMr, 1)} = ${fmtNum(coRow.lAirRequiredM3s, 1)} м³/с; R_CO = ${fmtNum(coRow.rDimensionlessG, 4)}; П_CO = ${fmtNum(coRow.piImpactG, 2)} м³/с.\n5) Диоксид азота (NO₂): L_п,NO2 = (10³ · ${fmtNum(no2Row.mGs, 2)}) / ${fmtNum(no2Row.pdkMr, 3)} = ${fmtNum(no2Row.lAirRequiredM3s, 1)} м³/с; R_NO2 = ${fmtNum(no2Row.rDimensionlessG, 4)}; П_NO2 = ${fmtNum(no2Row.piImpactG, 2)} м³/с.\n6) Группа суммации: L_п,сум = (10³ · ${fmtNum(sumRow.mGs, 2)}) / ${fmtNum(sumRow.pdkMr, 3)} = ${fmtNum(sumRow.lAirRequiredM3s, 1)} м³/с; R_сум = ${fmtNum(sumRow.rDimensionlessG, 4)}; П_сум = ${fmtNum(sumRow.piImpactG, 2)} м³/с.`}
            result={`D = ${fmtNum(section4.D, 2)} м ; Доминирующее вещество (по макс. П_i = ${fmtNum(section4.dominantPollutant.piImpactG, 2)} м³/с): ${section4.dominantPollutant.name}`}
          />

          <DetailedCalcCard
            number="4.3"
            title="Вспомогательные параметры ОНД-86 (Δt, f, v_м, m, n, F) и расчет НДВ_i"
            source="Хрусталев Б.М., гл. VI, п. 6.4.2, с. 499–500, формула (6.64); Методика ОНД-86, п. 2.3–2.5"
            formula="Δt = t_д − t_в ; f = 10³·(w_0²·D)/(H²·Δt) ; v_м = 0,65·∛((L_д·Δt)/H) ; m = 1/(0,67 + 0,1√f + 0,34∛f) ; НДВ_i = ((ПДК_мр,i − C_ф,i)·H²·∛(L_д·Δt)) / (A·F_i·m·n·η_р)"
            letters={[
              `A = ${fmtNum(input.A, 0)} — коэффициент, зависящий от температурной стратификации атмосферы района (${input.cityName}, ОНД-86)`,
              `t_в = ${fmtNum(input.tAir, 1)} °C — средняя максимальная температура наружного воздуха наиболее жаркого месяца года (СНиП 23-01-99* / ОНД-86)`,
              `C_ф,i = ${fmtNum(input.backgroundRatio, 2)} · ПДК_мр,i — фоновая концентрация i-го вещества в воздухе, мг/м³ (Хрусталев Б.М., с. 499)`,
              `F_i — безразмерный коэффициент скорости оседания примесей в атмосфере (Хрусталев Б.М., с. 500: для газов F = 1,0; для золы при КПД очистки η_з ≥ 90% F = 2,0; при 75% ≤ η_з < 90% F = 2,5; при η_з < 75% F = 3,0 → при текущем η_з = ${fmtNum(input.etaZ, 2)} принято F_зола = ${fmtNum(section4.sedimentationFAsh, 1)})`,
              `m = ${fmtNum(section4.mCoeff, 3)}, n = ${fmtNum(section4.nCoeff, 3)} — безразмерные коэффициенты, учитывающие условия выхода дымовых газов из устья дымовой трубы (с. 500)`,
              `η_р = ${fmtNum(input.etaRelief, 2)} — безразмерный коэффициент, учитывающий влияние рельефа местности (для ровной местности η_р = 1,0)`,
            ]}
            calculation={`1) Разность температур: Δt = ${fmtNum(input.tGas, 1)} − ${fmtNum(input.tAir, 1)} = ${fmtNum(section4.deltaT, 1)} °C.\n2) Параметр f = (1000 · ${fmtNum(input.w0, 1)}² · ${fmtNum(section4.D, 2)}) / (${fmtNum(input.H, 1)}² · ${fmtNum(section4.deltaT, 1)}) = ${fmtNum(section4.fOnd, 4)}; параметр v_м = 0,65 · ∛((${fmtNum(section4.LdM3s, 2)} · ${fmtNum(section4.deltaT, 1)}) / ${fmtNum(input.H, 1)}) = ${fmtNum(section4.vM, 3)} м/с.\n3) Коэффициент m (при f < 100): m = 1 / (0,67 + 0,1·√${fmtNum(section4.fOnd, 3)} + 0,34·∛${fmtNum(section4.fOnd, 3)}) = ${fmtNum(section4.mCoeff, 3)}; коэффициент n (при v_м = ${fmtNum(section4.vM, 2)} м/с): n = ${fmtNum(section4.nCoeff, 3)}.\n4) НДВ_тв (зола, F = ${fmtNum(section4.sedimentationFAsh, 1)}): НДВ_тв = ((${fmtNum(ashRow.pdkMr, 2)} − ${fmtNum(ashRow.cFon, 3)}) · ${fmtNum(input.H, 1)}² · ∛(${fmtNum(section4.LdM3s, 2)} · ${fmtNum(section4.deltaT, 1)})) / (${fmtNum(input.A, 0)} · ${fmtNum(section4.sedimentationFAsh, 1)} · ${fmtNum(section4.mCoeff, 3)} · ${fmtNum(section4.nCoeff, 3)} · ${fmtNum(input.etaRelief, 1)}) = ${fmtNum(ashRow.ndvGs, 2)} г/с (${fmtNum(ashRow.ndvTonsYear, 2)} т/год).\n5) НДВ_SO2 (F = 1,0): НДВ_SO2 = ${fmtNum(so2Row.ndvGs, 2)} г/с (${fmtNum(so2Row.ndvTonsYear, 2)} т/год).\n6) НДВ_CO (F = 1,0): НДВ_CO = ${fmtNum(coRow.ndvGs, 2)} г/с (${fmtNum(coRow.ndvTonsYear, 2)} т/год).\n7) НДВ_NO2 и группы суммации (F = 1,0): НДВ_NO2 = ${fmtNum(no2Row.ndvGs, 2)} г/с (${fmtNum(no2Row.ndvTonsYear, 2)} т/год).`}
            result={`НДВ_тв = ${fmtNum(ashRow.ndvGs, 2)} г/с ; НДВ_SO2 = ${fmtNum(so2Row.ndvGs, 2)} г/с ; НДВ_CO = ${fmtNum(coRow.ndvGs, 2)} г/с ; НДВ_NO2 = ${fmtNum(no2Row.ndvGs, 2)} г/с`}
          />
        </div>

        {/* Сводная таблица 4.1 */}
        <div className="overflow-x-auto border-t border-slate-200">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-4 text-left font-medium">Таблица 4.1 — Загрязняющее вещество</th>
                <th className="py-2.5 px-2.5 text-right font-medium">M<sub>i</sub>, г/с</th>
                <th className="py-2.5 px-2.5 text-right font-medium">M'<sub>i</sub>, т/год</th>
                <th className="py-2.5 px-2.5 text-right font-medium">C<sub>i</sub>, г/м³</th>
                <th className="py-2.5 px-2.5 text-right font-medium">ПДК<sub>мр</sub></th>
                <th className="py-2.5 px-2.5 text-right font-medium">L<sub>п</sub>, м³/с</th>
                <th className="py-2.5 px-2.5 text-right font-medium">R<sub>i</sub></th>
                <th className="py-2.5 px-2.5 text-right font-medium">П<sub>i</sub>, м³/с</th>
                <th className="py-2.5 px-2.5 text-right font-medium">НДВ<sub>i</sub>, г/с</th>
                <th className="py-2.5 px-4 text-right font-medium">НДВ'<sub>i</sub>, т/год</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {section4.pollutants.map((p) => {
                const isDominant = p.id === section4.dominantPollutant.id;
                return (
                  <tr key={p.id} className={isDominant ? 'bg-sky-50/60' : 'hover:bg-slate-50/70'}>
                    <td className="py-2.5 px-4 font-medium text-slate-900">
                      <div>{p.name}</div>
                      {isDominant && (
                        <div className="text-[11px] text-sky-700 font-normal">
                          Доминирующее вещество по макс. П<sub>i</sub>
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {fmtNum(p.mGs, 2)}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-slate-700">
                      {fmtNum(p.mTonsYear, 2)}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-slate-700">
                      {fmtNum(p.cExitGm3, 4)}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-slate-600">
                      {fmtNum(p.pdkMr, 3)}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-slate-700">
                      {fmtNum(p.lAirRequiredM3s, 1)}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-slate-700">
                      {fmtNum(p.rDimensionlessG, 4)}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {fmtNum(p.piImpactG, 2)}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-slate-700">
                      {fmtNum(p.ndvGs, 2)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">
                      {fmtNum(p.ndvTonsYear, 2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* РАЗДЕЛ 5: ПОДРОБНЫЙ РАСЧЕТ КОП, СЗЗ И КОНЦЕНТРАЦИИ В ТОЧКЕ (X, Y) */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-950">
              Раздел 5 — Подробный расчет КОП, санитарно-защитной зоны (СЗЗ) и рассеивания в точке (X, Y)
            </h2>
            <p className="text-xs text-slate-500">
              Источник: Хрусталев Б.М., Глава VI, п. 6.4.2, с. 500–505, формулы (6.65)–(6.68); Методика ОНД-86
            </p>
          </div>
          <button
            type="button"
            onClick={onSwitchToCharts}
            className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-800"
          >
            Открыть графики СЗЗ и ОНД-86 <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <DetailedCalcCard
            number="5.1"
            title="Коэффициент опасности предприятия (КОП) и категория опасности"
            source="Хрусталев Б.М., гл. VI, п. 6.4.2, с. 500–501, формула (6.65); Приложение 6.3 (с. 529–533)"
            formula="КОП = ∑ (M'_i / ПДК_сс,i)^(α_i)"
            letters={[
              `M'_i — масса годового выброса i-го загрязняющего вещества в атмосферу, т/год (из Раздела 3)`,
              `ПДК_сс,i — среднесуточная предельно допустимая концентрация i-го вещества, мг/м³ (Приложение 6.3: зола = ${fmtNum(input.pollutantNorms.ash.pdkSs, 3)}; SO₂ = ${fmtNum(input.pollutantNorms.so2.pdkSs, 2)}; CO = ${fmtNum(input.pollutantNorms.co.pdkSs, 1)}; NO₂ = ${fmtNum(input.pollutantNorms.no2.pdkSs, 2)})`,
              `α_i — безразмерная константа, учитывающая соотносительную опасность вещества (Хрусталев Б.М., с. 500: для веществ 1-го класса опасности α = 1,7; 2-го класса [NO₂] α = 1,3; 3-го класса [зола, SO₂] α = 1,0; 4-го класса [CO] α = 0,9)`,
              `Примечание (с. 500): при M'_i / ПДК_i < 1 значения КОП_i не учитываются (принимаются равными нулю)`,
            ]}
            calculation={section5.kopRows
              .map(
                (r) =>
                  `• ${r.name}: M'_i / ПДК_сс = ${fmtNum(r.mTonsYear, 2)} / ${fmtNum(r.pdkSs, 3)} = ${fmtNum(r.ratioMpdk, 2)} → КОП_i = (${fmtNum(r.ratioMpdk, 2)})^${fmtNum(r.alphaKop, 1)} = ${fmtNum(r.kopValue, 2)}`
              )
              .concat([
                `Суммарный КОП = ${section5.kopRows.map((r) => fmtNum(r.kopValue, 2)).join(' + ')} = ${fmtNum(section5.kopTotal, 2)}. По шкале категорий (с. 501): КОП = ${fmtNum(section5.kopTotal, 2)} → ${section5.kopCategory} категория опасности предприятия, нормативный размер СЗЗ l_0 = ${section5.szzBaseL0} м.`,
              ])
              .join('\n')}
            result={`КОП = ${fmtNum(section5.kopTotal, 2)} (${section5.kopCategory} категория опасности, l_0 = ${section5.szzBaseL0} м)`}
          />

          <DetailedCalcCard
            number="5.2"
            title="Расчет санитарно-защитной зоны (СЗЗ) по 8 румбам розы ветров"
            source="Хрусталев Б.М., гл. VI, п. 6.4.2, с. 501, формула (6.66)"
            formula="l_p = l_0 · (P_p / P_0) [м] , где P_0 = 100% / 8 = 12,5%"
            letters={[
              `l_0 = ${section5.szzBaseL0} м — расчетный (нормативный) размер СЗЗ для предприятия ${section5.kopCategory} категории опасности (с. 501)`,
              `P_p — повторяемость ветров данного румба p по многолетним наблюдениям для ${input.cityName}, % (из Таблицы 2.1)`,
              `P_0 = 12,5 % — среднеарифметическая повторяемость ветров одного румба при 8-румбовой розе ветров (100% / 8 = 12,5%)`,
            ]}
            calculation={section5.szzDirections
              .map(
                (d) =>
                  `• ${d.fullName}: l_${d.label} = ${section5.szzBaseL0} · (${fmtNum(d.Pp, 1)} / 12,5) = ${fmtNum(d.lpCalculated, 1)} м (принято с учетом норматива l ≥ l_0: ${fmtNum(d.lpAccepted, 1)} м)`
              )
              .join('\n')}
            result={section5.szzDirections
              .map((d) => `${d.label}: ${fmtNum(d.lpCalculated, 0)} (${fmtNum(d.lpAccepted, 0)}) м`)
              .join(' · ')}
          />

          <DetailedCalcCard
            number="5.3"
            title={`Определение приземной концентрации доминирующего вещества (${section4.dominantPollutant.shortName}) в точке (X = ${input.pointX} м; Y = ${input.pointY} м)`}
            source="Хрусталев Б.М., гл. VI, п. 6.4.2, с. 501–505, формулы (6.67) и (6.68); Методика ОНД-86, раздел 2"
            formula="X_м = ((5 − F)/4)·d·H ;  C_м = (A·M·F·m·n·η_р) / (H²·∛(L_д·Δt)) ;  C_x = S_1·C_м ;  C_y = S_2·C_x ;  C_действ = C_y + C_ф"
            letters={[
              `M = ${fmtNum(section4.dominantPollutant.mGs, 2)} г/с — массовый выброс доминирующего вещества (${section4.dominantPollutant.name})`,
              `F = ${fmtNum(section4.dominantPollutant.sedimentationF, 1)} — коэффициент скорости оседания доминирующего вещества`,
              `u_м = ${fmtNum(section5.uM, 3)} м/с — опасная скорость ветра (при v_м = ${fmtNum(section4.vM, 2)} м/с и f = ${fmtNum(section4.fOnd, 3)})`,
              `d = ${fmtNum(section5.dCoeff, 3)} — безразмерный коэффициент (Хрусталев Б.М., с. 502)`,
              `S_1 = ${fmtNum(section5.S1, 4)} — безразмерный коэффициент изменения концентрации по оси факела в зависимости от X / X_м = ${fmtNum(section5.xRatio, 3)} (с. 503)`,
              `t_y = ${fmtNum(section5.ty, 5)} — вспомогательный параметр при Y = ${fmtNum(input.pointY, 0)} м и X = ${fmtNum(input.pointX, 0)} м (с. 504)`,
              `S_2 = 1 / (1 + 5·t_y + 12,8·t_y² + 17·t_y³ + 45,1·t_y⁴)² = ${fmtNum(section5.S2, 4)} — безразмерный коэффициент изменения концентрации перпендикулярно оси факела (с. 504)`,
              `C_ф = ${fmtNum(section5.cFonDominant, 4)} мг/м³ — фоновая концентрация доминирующего вещества (${fmtNum(input.backgroundRatio, 2)} · ПДК_мр)`,
            ]}
            calculation={`1) Опасная скорость ветра u_м (при v_м = ${fmtNum(section4.vM, 2)} м/с): u_м = ${fmtNum(section5.uM, 3)} м/с.\n2) Безразмерный коэффициент d: d = ${fmtNum(section5.dCoeff, 3)}.\n3) Расстояние до точки максимальной концентрации: X_м = ((5 − ${fmtNum(section4.dominantPollutant.sedimentationF, 1)}) / 4) · ${fmtNum(section5.dCoeff, 3)} · ${fmtNum(input.H, 1)} = ${fmtNum(section5.Xm, 2)} м.\n4) Максимальная приземная концентрация на расстоянии X_м: C_м = (${fmtNum(input.A, 0)} · ${fmtNum(section4.dominantPollutant.mGs, 2)} · ${fmtNum(section4.dominantPollutant.sedimentationF, 1)} · ${fmtNum(section4.mCoeff, 3)} · ${fmtNum(section4.nCoeff, 3)} · ${fmtNum(input.etaRelief, 1)}) / (${fmtNum(input.H, 1)}² · ∛(${fmtNum(section4.LdM3s, 2)} · ${fmtNum(section4.deltaT, 1)})) = ${fmtNum(section5.Cm, 4)} мг/м³.\n5) Отношение X / X_м = ${fmtNum(input.pointX, 0)} / ${fmtNum(section5.Xm, 2)} = ${fmtNum(section5.xRatio, 3)} → коэффициент S_1 = ${fmtNum(section5.S1, 4)}.\n6) Концентрация на оси факела на расстоянии X = ${fmtNum(input.pointX, 0)} м: C_x = S_1 · C_м = ${fmtNum(section5.S1, 4)} · ${fmtNum(section5.Cm, 4)} = ${fmtNum(section5.Cx, 4)} мг/м³.\n7) Поперечный параметр t_y = (${fmtNum(Math.min(5, section5.uM), 3)} · ${fmtNum(input.pointY, 0)}²) / ${fmtNum(input.pointX, 0)}² = ${fmtNum(section5.ty, 5)} → коэффициент S_2 = ${fmtNum(section5.S2, 4)}.\n8) Концентрация в расчетной точке (X, Y) от источника: C_y = S_2 · C_x = ${fmtNum(section5.S2, 4)} · ${fmtNum(section5.Cx, 4)} = ${fmtNum(section5.Cy, 4)} мг/м³.\n9) Действующая концентрация с учетом фона: C_действ = C_y + C_ф = ${fmtNum(section5.Cy, 4)} + ${fmtNum(section5.cFonDominant, 4)} = ${fmtNum(section5.cEffectivePoint, 4)} мг/м³ (при ПДК_мр = ${fmtNum(section5.pdkDominant, 3)} мг/м³).`}
            result={`X_м = ${fmtNum(section5.Xm, 1)} м ; C_м = ${fmtNum(section5.Cm, 4)} мг/м³ ; C_x = ${fmtNum(section5.Cx, 4)} мг/м³ ; C_y = ${fmtNum(section5.Cy, 4)} мг/м³ ; C_действ = ${fmtNum(section5.cEffectivePoint, 4)} мг/м³ ≤ ПДК_мр`}
          />
        </div>
      </section>

      {/* РАЗДЕЛЫ 6 И 7: ПОДРОБНЫЙ РАСЧЕТ ЭКОНОМИЧЕСКОГО УЩЕРБА И ЭФФЕКТИВНОСТИ */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/70">
          <h2 className="text-sm font-semibold text-slate-950">
            Разделы 6 и 7 — Подробный расчет экономического ущерба и эффективности природоохранных мероприятий
          </h2>
          <p className="text-xs text-slate-500">
            Источник: Хрусталев Б.М., Глава VI, п. 6.3.2, с. 483–487, формулы (6.23)–(6.36); Методические указания БНТУ к разделам 6–7
          </p>
        </div>

        <div className="p-5 space-y-4">
          <DetailedCalcCard
            number="6.1–6.2"
            title="Расчет экономического ущерба без очистки (η_з = 0) и с золоуловителем (η_з), налогов и штрафов"
            source="Хрусталев Б.М., гл. VI, п. 6.3.2, с. 483–486; Методические указания кафедры «Инженерная экология» БНТУ"
            formula="M''_i = M'_i · A_i [усл. т/год] ;  У_i = γ · δ · f_i · M''_i [у.е.] ;  У_н,i = M'_i · n_i [у.е.] ;  У_ш,i = max(0; M'_i − НДВ'_i) · 15 · n_i [у.е.]"
            letters={[
              `γ = ${fmtNum(input.econGamma, 2)} у.е./усл.т — константа для перевода бальной оценки ущерба в денежные единицы`,
              `δ = ${fmtNum(input.econDelta, 2)} — показатель относительной опасности загрязнения атмосферного воздуха над территорией промышленных узлов и городов`,
              `f_i — поправка, учитывающая характер рассеивания примеси в атмосфере (для твердых частиц f_тв = ${fmtNum(input.econFAsh, 2)}; для газообразных примесей f_газы = ${fmtNum(input.econFGas, 2)})`,
              `A_i — показатель относительной агрессивности i-го вещества, усл.т/т (зола A_тв = ${fmtNum(ashEcon.aggressivenessAi, 1)}; SO₂ A_SO2 = ${fmtNum(so2Econ.aggressivenessAi, 1)}; CO A_CO = ${fmtNum(coEcon.aggressivenessAi, 1)}; NO₂ A_NO2 = ${fmtNum(no2Econ.aggressivenessAi, 1)})`,
              `n_i — ставка экологического налога за 1 т выбросов ЗВ по классам опасности, у.е./т (2 класс [NO₂] = ${fmtNum(no2Econ.taxRateNi, 2)}; 3 класс [зола, SO₂] = ${fmtNum(ashEcon.taxRateNi, 2)}; 4 класс [CO] = ${fmtNum(coEcon.taxRateNi, 2)})`,
              `${input.fineMultiplier} — кратность штрафных санкций за превышение нормативно допустимого выброса НДВ'_i`,
            ]}
            calculation={`1) Твердые частицы (зола) БЕЗ очистки (η_з = 0, M'_в = ${fmtNum(ashEcon.mPossibleTons, 2)} т/год, НДВ'_тв = ${fmtNum(ashEcon.ndvTonsYear, 2)} т/год):\n   M''_тв,в = ${fmtNum(ashEcon.mPossibleTons, 2)} · ${fmtNum(ashEcon.aggressivenessAi, 1)} = ${fmtNum(ashEcon.mReducedPossibleTons, 2)} усл.т/год;\n   У_тв,в = ${fmtNum(input.econGamma, 2)} · ${fmtNum(input.econDelta, 2)} · ${fmtNum(ashEcon.fDispersion, 2)} · ${fmtNum(ashEcon.mReducedPossibleTons, 2)} = ${fmtNum(ashEcon.damagePossibleU, 2)} у.е.;\n   Налог У_н,тв,в = ${fmtNum(ashEcon.mPossibleTons, 2)} · ${fmtNum(ashEcon.taxRateNi, 2)} = ${fmtNum(ashEcon.taxPossibleUn, 2)} у.е.; Штраф У_ш,тв,в = ${fmtNum(ashEcon.finePossibleUsh, 2)} у.е.\n2) Твердые частицы (зола) С ОЧИСТКОЙ (при η_з = ${fmtNum(input.etaZ, 2)}, M'_ф = ${fmtNum(ashEcon.mActualTons, 2)} т/год):\n   M''_тв,ф = ${fmtNum(ashEcon.mActualTons, 2)} · ${fmtNum(ashEcon.aggressivenessAi, 1)} = ${fmtNum(ashEcon.mReducedActualTons, 2)} усл.т/год;\n   У_тв,ф = ${fmtNum(input.econGamma, 2)} · ${fmtNum(input.econDelta, 2)} · ${fmtNum(ashEcon.fDispersion, 2)} · ${fmtNum(ashEcon.mReducedActualTons, 2)} = ${fmtNum(ashEcon.damageActualU, 2)} у.е.;\n   Налог У_н,тв,ф = ${fmtNum(ashEcon.mActualTons, 2)} · ${fmtNum(ashEcon.taxRateNi, 2)} = ${fmtNum(ashEcon.taxActualUn, 2)} у.е.; Штраф У_ш,тв,ф = ${fmtNum(ashEcon.fineActualUsh, 2)} у.е.\n3) Газообразные вещества (SO₂, CO, NO₂):\n   • SO₂: M'' = ${fmtNum(so2Econ.mReducedActualTons, 2)} усл.т/год; У_SO2 = ${fmtNum(so2Econ.damageActualU, 2)} у.е.; Налог = ${fmtNum(so2Econ.taxActualUn, 2)} у.е.; Штраф = ${fmtNum(so2Econ.fineActualUsh, 2)} у.е.\n   • CO: M'' = ${fmtNum(coEcon.mReducedActualTons, 2)} усл.т/год; У_CO = ${fmtNum(coEcon.damageActualU, 2)} у.е.; Налог = ${fmtNum(coEcon.taxActualUn, 2)} у.е.; Штраф = ${fmtNum(coEcon.fineActualUsh, 2)} у.е.\n   • NO₂: M'' = ${fmtNum(no2Econ.mReducedActualTons, 2)} усл.т/год; У_NO2 = ${fmtNum(no2Econ.damageActualU, 2)} у.е.; Налог = ${fmtNum(no2Econ.taxActualUn, 2)} у.е.; Штраф = ${fmtNum(no2Econ.fineActualUsh, 2)} у.е.\n4) Предотвращенный экономический ущерб:\n   У_пред = ∑У_в,полн − ∑У_ф,полн = ${fmtNum(section6.totalPossibleDamageFull, 2)} − ${fmtNum(section6.totalActualDamageFull, 2)} = ${fmtNum(section6.preventedDamageTotal, 2)} у.е./год.`}
            result={`∑У_в,полн = ${fmtNum(section6.totalPossibleDamageFull, 2)} у.е. ; ∑У_ф,полн = ${fmtNum(section6.totalActualDamageFull, 2)} у.е. ; У_пред = ${fmtNum(section6.preventedDamageTotal, 2)} у.е./год`}
          />

          <DetailedCalcCard
            number="7.1"
            title="Эксплуатационные затраты на газоочистку (N_у, N_г, З_э, З_а, З_р, З_тек) и экономический эффект (Э_о, Э_х)"
            source="Хрусталев Б.М., гл. VI, п. 6.3.2, с. 486–487, формулы (6.33)–(6.36); Методические указания БНТУ к разд. 7"
            formula="N_у = (L_д · P · k) / 1000 [кВт] ;  N_г = N_у · τ [кВт·ч] ;  З_тек = З_э + З_а + З_р ;  Э_о = У_пред − З_тек ;  Э_х = Э_о − З_кап · k_н"
            letters={[
              `L_д = ${fmtNum(section4.LdM3s, 2)} м³/с — объемный расход очищаемых дымовых газов (из Раздела 4)`,
              `P = ${fmtNum(input.pressureDropPa, 0)} Па — потеря давления (гидравлическое сопротивление) в аппарате очистки газа (${input.ashCollectorName})`,
              `k = ${fmtNum(input.fanReserveK, 2)} — коэффициент запаса мощности электродвигателя тягодутьевого устройства`,
              `C_эл = ${fmtNum(input.electricityCost, 2)} у.е./(кВт·ч) — тариф на электроэнергию`,
              `З_кап = ${fmtNum(section7.capitalCostZkap, 2)} у.е. — капитальные затраты на газоочистное оборудование`,
              `З_а = ${fmtNum(input.amortizationRate * 100, 2)}% · З_кап — годовые амортизационные отчисления (норматив 2,7% от стоимости оборудования)`,
              `З_р = ${fmtNum(input.repairRate * 100, 2)}% · З_кап — годовые затраты на текущий ремонт (норматив 3,33% от капитальных затрат)`,
              `k_н = ${fmtNum(input.normEfficiencyKn, 2)} — нормативный коэффициент экономической эффективности капитальных вложений (Хрусталев Б.М., с. 487: E_н = 0,12 год⁻¹)`,
            ]}
            calculation={`1) Установленная мощность на преодоление сопротивления золоуловителя: N_у = (${fmtNum(section4.LdM3s, 2)} · ${fmtNum(input.pressureDropPa, 0)} · ${fmtNum(input.fanReserveK, 2)}) / 1000 = ${fmtNum(section7.installedPowerNuKw, 3)} кВт.\n2) Годовое потребление электроэнергии: N_г = ${fmtNum(section7.installedPowerNuKw, 3)} · ${fmtNum(input.tauHours, 0)} = ${fmtNum(section7.annualEnergyNgKwh, 2)} кВт·ч/год.\n3) Затраты на электроэнергию: З_э = ${fmtNum(section7.annualEnergyNgKwh, 2)} · ${fmtNum(input.electricityCost, 2)} = ${fmtNum(section7.energyCostZe, 2)} у.е./год.\n4) Амортизационные отчисления: З_а = ${fmtNum(input.amortizationRate, 3)} · ${fmtNum(section7.capitalCostZkap, 2)} = ${fmtNum(section7.amortizationCostZa, 2)} у.е./год.\n5) Затраты на текущий ремонт: З_р = ${fmtNum(input.repairRate, 4)} · ${fmtNum(section7.capitalCostZkap, 2)} = ${fmtNum(section7.repairCostZr, 2)} у.е./год.\n6) Суммарные текущие затраты: З_тек = ${fmtNum(section7.energyCostZe, 2)} + ${fmtNum(section7.amortizationCostZa, 2)} + ${fmtNum(section7.repairCostZr, 2)} = ${fmtNum(section7.totalCurrentCostsZtek, 2)} у.е./год.\n7) Общий экономический эффект: Э_о = У_пред − З_тек = ${fmtNum(section6.preventedDamageTotal, 2)} − ${fmtNum(section7.totalCurrentCostsZtek, 2)} = ${fmtNum(section7.overallEconomicEffectEo, 2)} у.е./год.\n8) Чистая экономическая эффективность: Э_х = Э_о − З_кап · k_н = ${fmtNum(section7.overallEconomicEffectEo, 2)} − ${fmtNum(section7.capitalCostZkap, 2)} · ${fmtNum(input.normEfficiencyKn, 2)} = ${fmtNum(section7.netEconomicEfficiencyEx, 2)} у.е./год.`}
            result={`З_тек = ${fmtNum(section7.totalCurrentCostsZtek, 2)} у.е./год ; Э_о = ${fmtNum(section7.overallEconomicEffectEo, 2)} у.е./год ; Э_х = ${fmtNum(section7.netEconomicEfficiencyEx, 2)} у.е./год`}
          />
        </div>
      </section>

      {/* Сравнение вариантов КПД золоуловителя η_з = 0,78 vs η_з = 0,98 */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Сравнение эффективности золоуловителя (η<sub>з</sub> = 0,78 против η<sub>з</sub> = 0,98)
            </h2>
            <p className="text-xs text-slate-500">
              Мгновенное переключение степени очистки и оценка влияния на выброс золы, КОП и экономический эффект
            </p>
          </div>
          <button
            type="button"
            onClick={onSwitchToCharts}
            className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-800"
          >
            Открыть графики ОНД-86 <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-4 text-left font-medium">Вариант газоочистки</th>
                <th className="py-2.5 px-3 text-right font-medium">M<sub>тв</sub>, г/с</th>
                <th className="py-2.5 px-3 text-right font-medium">M'<sub>тв</sub>, т/год</th>
                <th className="py-2.5 px-3 text-right font-medium">F<sub>зола</sub></th>
                <th className="py-2.5 px-3 text-right font-medium">НДВ<sub>тв</sub>, г/с</th>
                <th className="py-2.5 px-3 text-right font-medium">КОП (Кат.)</th>
                <th className="py-2.5 px-3 text-right font-medium">У<sub>пред</sub>, у.е.</th>
                <th className="py-2.5 px-3 text-right font-medium">Э<sub>х</sub>, у.е./год</th>
                <th className="py-2.5 px-4 text-right font-medium">Действие</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[etaComparison.eta078, etaComparison.eta098].map((item) => {
                const isActive = Math.abs(input.etaZ - item.etaZ) < 0.005;
                return (
                  <tr key={item.etaZ} className={isActive ? 'bg-sky-50/50' : ''}>
                    <td className="py-2.5 px-4 font-medium text-slate-900">{item.label}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold">
                      {fmtNum(item.mAshGs, 2)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                      {fmtNum(item.mAshTonsYear, 2)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                      {fmtNum(item.sedimentationF, 1)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                      {fmtNum(item.ndvAshGs, 2)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                      {fmtNum(item.kopTotal, 1)} (Кат. {item.kopCategory})
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                      {fmtNum(item.preventedDamageTotal, 0)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-emerald-700">
                      {fmtNum(item.netEconomicEfficiencyEx, 0)}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      {isActive ? (
                        <span className="text-sky-700 font-semibold">Активно</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onApplyEta(item.etaZ)}
                          className="text-sky-700 hover:underline font-medium"
                        >
                          Применить
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

interface DetailedCalcCardProps {
  number: string;
  title: string;
  source: string;
  formula: string;
  letters: string[];
  calculation: string;
  result: string;
}

const DetailedCalcCard: React.FC<DetailedCalcCardProps> = ({
  number,
  title,
  source,
  formula,
  letters,
  calculation,
  result,
}) => (
  <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-4 space-y-2.5">
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h3 className="text-xs font-bold text-slate-950">
        <span className="font-mono text-sky-700 mr-1.5">[{number}]</span>
        {title}
      </h3>
      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
        <BookOpen className="w-3 h-3 text-slate-400 shrink-0" />
        {source}
      </span>
    </div>

    {/* Символьная формула */}
    <div className="px-3 py-2 rounded bg-white border border-slate-200/90 font-mono text-xs text-sky-950 font-semibold">
      {formula}
    </div>

    {/* Расшифровка по буквам */}
    <div className="space-y-1 pl-1">
      <div className="text-[11px] font-semibold text-slate-700">
        Расшифровка входящих величин и откуда взяты коэффициенты:
      </div>
      <ul className="space-y-0.5 text-xs text-slate-600 list-disc pl-4">
        {letters.map((item, idx) => (
          <li key={idx} className="leading-relaxed">
            {item}
          </li>
        ))}
      </ul>
    </div>

    {/* Подстановка чисел */}
    <div className="space-y-1">
      <div className="text-[11px] font-semibold text-slate-700">Подстановка чисел и вычисление:</div>
      <pre className="whitespace-pre-wrap font-mono tabular-nums text-xs text-slate-800 bg-white border border-slate-200/80 rounded p-2.5 leading-relaxed">
        {calculation}
      </pre>
    </div>

    {/* Итоговый ответ */}
    <div className="flex items-center justify-between pt-1 text-xs">
      <span className="font-medium text-slate-500">Итоговый результат:</span>
      <span className="font-mono tabular-nums font-bold text-emerald-800">{result}</span>
    </div>
  </div>
);
