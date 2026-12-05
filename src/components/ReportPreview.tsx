import React from 'react';
import { Printer, FileSpreadsheet, FileText } from 'lucide-react';
import { CourseworkCalculationResult, fmtNum } from '../utils/calculations';
import { ExportFormatType } from '../utils/exporters';
import {
  Drawing2_1_WindRose,
  Drawing3_1_TechScheme,
  Drawing3_2_Kno2Graph,
  Drawing5_1_SzzPlan,
  Drawing5_2_PlumeAxial,
  Drawing5_3_PlumeTransverse,
  Drawing6_1_DamageComparison,
  Frac,
  GostEquationBlock,
  Radical,
  SumSign,
} from './ReportDrawings';

interface ReportPreviewProps {
  result: CourseworkCalculationResult;
  onRequestExport: (format: ExportFormatType) => void;
}

export const ReportPreview: React.FC<ReportPreviewProps> = ({ result, onRequestExport }) => {
  const { input, section3, section4, section5, section6, section7, etaComparison } = result;
  const ashRow = section4.pollutants.find((p) => p.id === 'ash')!;
  const so2Row = section4.pollutants.find((p) => p.id === 'so2')!;
  const coRow = section4.pollutants.find((p) => p.id === 'co')!;
  const no2Row = section4.pollutants.find((p) => p.id === 'no2')!;
  const sumRow = section4.pollutants.find((p) => p.id === 'summation')!;

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-4">
      {/* Панель быстрой навигации по разделам записки */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {[
            { id: 'sec-title', label: 'Титульный' },
            { id: 'sec-1', label: '1. Задание' },
            { id: 'sec-2', label: '2. Климат + Чертеж 2.1' },
            { id: 'sec-3', label: '3. Выбросы + Чертежи 3.1–3.2' },
            { id: 'sec-4', label: '4. Анализ и НДВ' },
            { id: 'sec-5', label: '5. КОП, СЗЗ, ОНД-86 + Чертежи 5.1–5.3' },
            { id: 'sec-6', label: '6. Ущерб + Чертеж 6.1' },
            { id: 'sec-7', label: '7. Эффект' },
            { id: 'sec-concl', label: 'Заключение' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollTo(item.id)}
              className="px-2.5 py-1 rounded-md text-slate-600 hover:text-slate-950 hover:bg-slate-100 transition-colors font-medium"
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            Печать / PDF
          </button>
          <button
            type="button"
            onClick={() => onRequestExport('excel')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Excel (с формулами и БД)
          </button>
          <button
            type="button"
            onClick={() => onRequestExport('word')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-sky-800 bg-sky-50 border border-sky-200 rounded-lg hover:bg-sky-100 transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            Word (ГОСТ + чертежи)
          </button>
        </div>
      </div>

      {/* Лист пояснительной записки (оформление ГОСТ 7.32-2017) */}
      <article className="bg-white border border-slate-200 rounded-xl shadow-xs max-w-[960px] mx-auto px-6 sm:px-12 py-10 text-[13.5px] leading-relaxed text-slate-900 space-y-8">
        {/* Титульный лист */}
        <section id="sec-title" className="border border-slate-300 p-8 sm:p-10 space-y-10">
          <div className="text-center space-y-1 text-xs uppercase tracking-wide font-semibold text-slate-800">
            <div>Министерство образования Республики Беларусь</div>
            <div>{input.universityName}</div>
            <div className="normal-case font-medium text-slate-600">{input.facultyName}</div>
            <div className="normal-case font-medium text-slate-600">{input.departmentName}</div>
          </div>

          <div className="text-center space-y-3 py-6">
            <div className="text-lg font-bold tracking-wide uppercase">Пояснительная записка</div>
            <div className="text-sm text-slate-700">
              к курсовой работе по дисциплине «Инженерная экология»
            </div>
            <div className="text-base font-bold text-slate-950 max-w-xl mx-auto">
              на тему: «Эколого-экономическое обоснование проектируемого промышленного объекта (
              {input.cityName})»
            </div>
            <div className="text-xs font-mono text-slate-500 pt-1">{input.variantCode}</div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 text-xs">
            <div />
            <div className="space-y-4">
              <div>
                <div className="text-slate-500">Исполнитель (студент гр. {input.studentGroup}):</div>
                <div className="font-semibold text-slate-900 mt-0.5">{input.studentName}</div>
              </div>
              <div>
                <div className="text-slate-500">Руководитель:</div>
                <div className="font-semibold text-slate-900 mt-0.5">{input.teacherName}</div>
              </div>
            </div>
          </div>

          <div className="text-center text-xs font-semibold text-slate-700 pt-4">
            {input.cityAndYear}
          </div>
        </section>

        {/* Раздел 1 */}
        <section id="sec-1" className="space-y-3 pt-2">
          <h2 className="text-base font-bold uppercase tracking-tight border-b border-slate-200 pb-1.5">
            1. Задание на проектирование
          </h2>
          <p>
            Исходные данные для эколого-экономического обоснования проектируемой котельной ({input.cityName})
            приняты по индивидуальному варианту задания и справочным таблицам главы VI учебного пособия
            «Теплоснабжение и вентиляция. Курсовое и дипломное проектирование» под ред. проф. Б. М. Хрусталева
            (М.: Изд-во АСВ, 2005, с. 454–535): характеристики топлива — по Таблице 6.12 (с. 475–477),
            характеристики топки и котла — по Таблицам 6.13 и 6.14 (с. 478–479), характеристики золоуловителя —
            по Таблице 6.10 (с. 471), значения ПДК и классы опасности — по Приложениям 6.3 и 6.4 (с. 529–534).
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-50 text-left">
                  <th className="border border-slate-300 px-3 py-2 font-semibold">Показатель</th>
                  <th className="border border-slate-300 px-2 py-2 text-center font-semibold">Обозн.</th>
                  <th className="border border-slate-300 px-2 py-2 text-center font-semibold">Ед. изм.</th>
                  <th className="border border-slate-300 px-3 py-2 text-right font-semibold">Значение</th>
                  <th className="border border-slate-300 px-3 py-2 font-semibold">Источник</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-slate-300 px-3 py-1.5">Место строительства объекта</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center">—</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center">—</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-right font-medium">{input.cityName}</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-slate-600">По заданию</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 px-3 py-1.5">Вид и марка топлива</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center">—</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center">—</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-right">{input.fuelName}</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-slate-600">Табл. 6.12, с. 475</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 px-3 py-1.5">Тип топочного устройства</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center">—</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center">—</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-right">{input.furnaceName}</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-slate-600">Табл. 6.13, 6.14</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 px-3 py-1.5">Годовой расход топлива / фонд времени</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">
                    B<sub>т</sub> / τ
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center">т/год / ч/год</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-right font-mono tabular-nums">
                    {fmtNum(input.BtYearTons, 0)} / {fmtNum(input.tauHours, 0)}
                  </td>
                  <td className="border border-slate-300 px-3 py-1.5 text-slate-600">По заданию</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 px-3 py-1.5">Влажность, зольность, сера рабочего топлива</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">
                    W<sup>p</sup> / A<sup>p</sup> / S<sup>p</sup>
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center">%</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-right font-mono tabular-nums">
                    {fmtNum(input.Wp, 1)} / {fmtNum(input.Ap, 1)} / {fmtNum(input.Sp, 2)}
                  </td>
                  <td className="border border-slate-300 px-3 py-1.5 text-slate-600">Табл. 6.12, с. 475</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 px-3 py-1.5">Низшая теплота сгорания и объем сухих газов</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">
                    Q<sub>н</sub><sup>p</sup> / L<sub>г</sub><sup>0</sup>
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center">МДж/кг / м³/кг</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-right font-mono tabular-nums">
                    {fmtNum(input.Qn, 2)} / {fmtNum(input.L0g, 2)}
                  </td>
                  <td className="border border-slate-300 px-3 py-1.5 text-slate-600">Табл. 6.12, с. 475</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 px-3 py-1.5">Коэффициент уноса золы, избыток воздуха, потери</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">
                    f / α / q<sub>3</sub> / q<sub>4</sub>
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center">— / — / % / %</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-right font-mono tabular-nums">
                    {fmtNum(input.fAsh, 4)} / {fmtNum(input.alphaAir, 2)} / {fmtNum(input.q3, 2)} / {fmtNum(input.q4, 1)}
                  </td>
                  <td className="border border-slate-300 px-3 py-1.5 text-slate-600">Табл. 6.13, 6.14, с. 478–479</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 px-3 py-1.5">Золоуловитель и степень очистки</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">
                    η<sub>з</sub>
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center">доли ед.</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-right font-mono tabular-nums">
                    {fmtNum(input.etaZ, 2)} ({input.ashCollectorName})
                  </td>
                  <td className="border border-slate-300 px-3 py-1.5 text-slate-600">Табл. 6.10, с. 471</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 px-3 py-1.5">Параметры дымовой трубы</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">
                    H / w<sub>0</sub> / t<sub>д</sub>
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center">м / м/с / °C</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-right font-mono tabular-nums">
                    {fmtNum(input.H, 1)} / {fmtNum(input.w0, 1)} / {fmtNum(input.tGas, 0)}
                  </td>
                  <td className="border border-slate-300 px-3 py-1.5 text-slate-600">По заданию</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 px-3 py-1.5">Координаты расчетной точки местности</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">X ; Y</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center">м</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-right font-mono tabular-nums">
                    {fmtNum(input.pointX, 0)} ; {fmtNum(input.pointY, 0)}
                  </td>
                  <td className="border border-slate-300 px-3 py-1.5 text-slate-600">По заданию</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Раздел 2 */}
        <section id="sec-2" className="space-y-3 pt-2">
          <h2 className="text-base font-bold uppercase tracking-tight border-b border-slate-200 pb-1.5">
            2. Климатическая характеристика района строительства ({input.cityName})
          </h2>
          <p>
            По методике ОНД-86 и СНиП 23-01-99* «Строительная климатология» для района строительства (
            {input.cityName}) приняты: коэффициент температурной стратификации атмосферы{' '}
            <span className="font-mono font-semibold">A = {fmtNum(input.A, 0)}</span>, средняя максимальная
            температура наружного воздуха наиболее жаркого месяца года{' '}
            <span className="font-mono font-semibold">
              t<sub>в</sub> = {fmtNum(input.tAir, 1)} °C
            </span>
            , коэффициент рельефа местности{' '}
            <span className="font-mono font-semibold">
              η<sub>р</sub> = {fmtNum(input.etaRelief, 2)}
            </span>
            , фоновая концентрация загрязняющих веществ{' '}
            <span className="font-mono font-semibold">
              C<sub>ф,i</sub> = {fmtNum(input.backgroundRatio, 2)} · ПДК<sub>мр,i</sub>
            </span>
            . Повторяемость направлений ветра P<sub>p</sub> (%) по 8 румбам представлена на чертеже (рисунок 2.1).
          </p>

          {/* Чертеж 2.1 — Роза ветров */}
          <Drawing2_1_WindRose result={result} />
        </section>

        {/* Раздел 3 */}
        <section id="sec-3" className="space-y-4 pt-2">
          <h2 className="text-base font-bold uppercase tracking-tight border-b border-slate-200 pb-1.5">
            3. Расчет количества выбросов загрязняющих веществ в атмосферу при сжигании топлива
          </h2>

          <p>
            Принципиальная технологическая схема тракта дымоудаления и очистки дымовых газов проектируемой котельной
            приведена на рисунке 3.1.
          </p>

          {/* Чертеж 3.1 — Принципиальная схема котельной, золоуловителя и дымовой трубы */}
          <Drawing3_1_TechScheme result={result} />

          <GostEquationBlock
            eqNo="3.1"
            title="Пересчет годового расхода топлива в секундный и часовой расход"
            source="Хрусталев Б.М., с. 474"
            symbolicEquation={
              <>
                <i>B</i>
                <sub>с</sub> ={' '}
                <Frac
                  num={
                    <>
                      <i>B</i>
                      <sub>т</sub> · 10<sup>6</sup>
                    </>
                  }
                  den={
                    <>
                      <i>τ</i> · 3600
                    </>
                  }
                />{' '}
                [г/с] ; &nbsp;&nbsp; <i>B</i>
                <sub>ч</sub> ={' '}
                <Frac
                  num={
                    <>
                      <i>B</i>
                      <sub>т</sub> · 10<sup>3</sup>
                    </>
                  }
                  den={<i>τ</i>}
                />{' '}
                [кг/ч]
              </>
            }
            legend={[
              `где B_т = ${fmtNum(input.BtYearTons, 0)} т/год — годовой расход топлива котельной (по заданию);`,
              `τ = ${fmtNum(input.tauHours, 0)} ч/год — годовой фонд рабочего времени котельной (по заданию);`,
              `10⁶ — коэффициент перевода тонн в граммы (1 т = 10⁶ г); 3600 — число секунд в одном часе.`,
            ]}
            substitutionEquation={
              <>
                <i>B</i>
                <sub>с</sub> ={' '}
                <Frac
                  num={
                    <>
                      {fmtNum(input.BtYearTons, 0)} · 10<sup>6</sup>
                    </>
                  }
                  den={<>{fmtNum(input.tauHours, 0)} · 3600</>}
                />{' '}
                = <b>{fmtNum(section3.BsGs, 2)} г/с</b> ({fmtNum(section3.BsKgs, 5)} кг/с) ; &nbsp;&nbsp; <i>B</i>
                <sub>ч</sub> ={' '}
                <Frac
                  num={
                    <>
                      {fmtNum(input.BtYearTons, 0)} · 10<sup>3</sup>
                    </>
                  }
                  den={<>{fmtNum(input.tauHours, 0)}</>}
                />{' '}
                = <b>{fmtNum(section3.BhKgh, 2)} кг/ч</b>
              </>
            }
          />

          <GostEquationBlock
            eqNo="3.2"
            title="3.1 Массовый и валовой выброс твердых частиц (летучей золы)"
            source="Хрусталев Б.М., с. 474, формулы (6.12), (6.13)"
            symbolicEquation={
              <>
                <i>M</i>
                <sub>тв</sub> = <i>B</i>
                <sub>с</sub> · <i>A</i>
                <sup>p</sup> · <i>f</i> · (1 − <i>η</i>
                <sub>з</sub>) [г/с] ; &nbsp;&nbsp; <i>M&apos;</i>
                <sub>тв</sub> = <i>M</i>
                <sub>тв</sub> · <i>τ</i> · 3600 · 10<sup>−6</sup> [т/год]
              </>
            }
            legend={[
              `где B_с = ${fmtNum(section3.BsGs, 2)} г/с — секундный расход топлива (из уравнения 3.1);`,
              `A^p = ${fmtNum(input.Ap, 1)} % — зольность рабочего топлива марки «${input.fuelMark}» (принята по Таблице 6.12, с. 475);`,
              `f = ${fmtNum(input.fAsh, 4)} — коэффициент уноса золы дымовыми газами для топки «${input.furnaceName}» (принят по Таблицам 6.13 и 6.14, с. 478–479, табличное значение уменьшено в 100 раз);`,
              `η_з = ${fmtNum(input.etaZ, 2)} — степень очистки дымовых газов в золоуловителе «${input.ashCollectorName}» (Таблица 6.10, с. 471).`,
            ]}
            substitutionEquation={
              <>
                <i>M</i>
                <sub>тв</sub> = {fmtNum(section3.BsGs, 2)} · {fmtNum(input.Ap, 1)} · {fmtNum(input.fAsh, 4)} · (1 −{' '}
                {fmtNum(input.etaZ, 2)}) = <b>{fmtNum(section3.mAshGs, 2)} г/с</b> ; &nbsp;&nbsp; <i>M&apos;</i>
                <sub>тв</sub> = {fmtNum(section3.mAshGs, 2)} · {fmtNum(input.tauHours, 0)} · 3600 · 10<sup>−6</sup> ={' '}
                <b>{fmtNum(section3.mAshTonsYear, 2)} т/год</b>
              </>
            }
            note={`Без газоочистки (при η_з = 0): M_тв,0 = ${fmtNum(section3.mAshUnpurifiedGs, 2)} г/с (${fmtNum(section3.mAshUnpurifiedTonsYear, 2)} т/год). При η_з = 0,98: M_тв(0,98) = ${fmtNum(etaComparison.eta098.mAshGs, 2)} г/с (${fmtNum(etaComparison.eta098.mAshTonsYear, 2)} т/год).`}
          />

          <GostEquationBlock
            eqNo="3.3"
            title="3.2 Массовый и валовой выброс диоксида серы (SO₂)"
            source="Хрусталев Б.М., с. 478, формула (6.15)"
            symbolicEquation={
              <>
                <i>M</i>
                <sub>
                  SO<sub>2</sub>
                </sub>{' '}
                = 0,02 · <i>B</i>
                <sub>с</sub> · <i>S</i>
                <sup>p</sup> · (1 − <i>η&apos;</i>
                <sub>
                  SO<sub>2</sub>
                </sub>
                ) · (1 − <i>η&apos;&apos;</i>
                <sub>
                  SO<sub>2</sub>
                </sub>
                ) [г/с] ; &nbsp;&nbsp; <i>M&apos;</i>
                <sub>
                  SO<sub>2</sub>
                </sub>{' '}
                = <i>M</i>
                <sub>
                  SO<sub>2</sub>
                </sub>{' '}
                · <i>τ</i> · 3600 · 10<sup>−6</sup> [т/год]
              </>
            }
            legend={[
              `где 0,02 = μ_SO2 / (100 · μ_S) = 64 / 3200 — стехиометрический коэффициент пересчета серы в диоксид серы SO₂;`,
              `B_с = ${fmtNum(section3.BsGs, 2)} г/с — секундный расход топлива;`,
              `S^p = ${fmtNum(input.Sp, 2)} % — содержание серы в рабочем топливе (Таблица 6.12, с. 475);`,
              `η'_SO2 = ${fmtNum(input.etaSO2Primary, 2)} — доля оксидов серы, связываемых летучей золой в газоходах котла (с. 478);`,
              `η''_SO2 = ${fmtNum(input.etaSO2Secondary, 2)} — доля оксидов серы, улавливаемых в золоуловителе попутно с твердыми частицами.`,
            ]}
            substitutionEquation={
              <>
                <i>M</i>
                <sub>
                  SO<sub>2</sub>
                </sub>{' '}
                = 0,02 · {fmtNum(section3.BsGs, 2)} · {fmtNum(input.Sp, 2)} · (1 − {fmtNum(input.etaSO2Primary, 2)}) ·
                (1 − {fmtNum(input.etaSO2Secondary, 2)}) = <b>{fmtNum(section3.mSo2Gs, 2)} г/с</b> (
                <b>{fmtNum(section3.mSo2TonsYear, 2)} т/год</b>)
              </>
            }
          />

          <GostEquationBlock
            eqNo="3.4"
            title="3.3 Выход и массовый выброс оксида углерода (CO)"
            source="Хрусталев Б.М., с. 479, формулы (6.16) и (6.17)"
            symbolicEquation={
              <>
                <i>C</i>
                <sub>CO</sub> = <i>q</i>
                <sub>3</sub> · <i>R</i> · <i>Q</i>
                <sub>н</sub>
                <sup>p</sup> [кг/т] ; &nbsp;&nbsp; <i>M</i>
                <sub>CO</sub> = 0,001 · <i>B</i>
                <sub>с</sub> · <i>C</i>
                <sub>CO</sub> ·{' '}
                <span>
                  (1 − <Frac num={<><i>q</i><sub>4</sub></>} den={100} />)
                </span>{' '}
                [г/с]
              </>
            }
            legend={[
              `где q_3 = ${fmtNum(input.q3, 2)} % — потери теплоты от химической неполноты сгорания топлива (Таблица 6.14, с. 479);`,
              `R = ${fmtNum(input.Rco, 2)} — доля потери теплоты q_3, обусловленная наличием в продуктах сгорания оксида углерода CO (с. 479: для твердого топлива R = 1,0; для мазута R = 0,65; для газа R = 0,5);`,
              `Q_н^p = ${fmtNum(input.Qn, 2)} МДж/кг — низшая теплота сгорания рабочего топлива (Таблица 6.12, с. 475);`,
              `q_4 = ${fmtNum(input.q4, 2)} % — потери теплоты от механической неполноты сгорания топлива (Таблица 6.14, с. 479).`,
            ]}
            substitutionEquation={
              <>
                <i>C</i>
                <sub>CO</sub> = {fmtNum(input.q3, 2)} · {fmtNum(input.Rco, 2)} · {fmtNum(input.Qn, 2)} ={' '}
                <b>{fmtNum(section3.cCoKgTon, 2)} кг/т</b> ; &nbsp;&nbsp; <i>M</i>
                <sub>CO</sub> = 0,001 · {fmtNum(section3.BsGs, 2)} · {fmtNum(section3.cCoKgTon, 2)} ·{' '}
                <span>
                  (1 − <Frac num={fmtNum(input.q4, 1)} den={100} />)
                </span>{' '}
                = <b>{fmtNum(section3.mCoGs, 2)} г/с</b> (<b>{fmtNum(section3.mCoTonsYear, 2)} т/год</b>)
              </>
            }
          />

          <GostEquationBlock
            eqNo="3.5"
            title="3.4 Тепловая мощность топки Q_p и массовый выброс диоксида азота (NO₂)"
            source="Хрусталев Б.М., с. 480–481, формула (6.18), Рис. 6.2"
            symbolicEquation={
              <>
                <i>Q</i>
                <sub>p</sub> ={' '}
                <Frac
                  num={
                    <>
                      <i>Q</i>
                      <sub>н</sub>
                      <sup>p</sup> · 10<sup>3</sup> · <i>B</i>
                      <sub>т</sub> · 10<sup>3</sup>
                    </>
                  }
                  den={
                    <>
                      3600 · <i>τ</i>
                    </>
                  }
                />{' '}
                [кВт] ; &nbsp;&nbsp; <i>M</i>
                <sub>
                  NO<sub>2</sub>
                </sub>{' '}
                = 0,001 · <i>B</i>
                <sub>с</sub> · <i>Q</i>
                <sub>н</sub>
                <sup>p</sup> · <i>K</i>
                <sub>
                  NO<sub>2</sub>
                </sub>{' '}
                · (1 − <i>β</i>) [г/с]
              </>
            }
            legend={[
              `где Q_p = ${fmtNum(section3.QpKw, 0)} кВт (${fmtNum(section3.QpMw, 3)} МВт) — тепловая мощность топки котла;`,
              `K_NO2 = ${fmtNum(section3.effectiveKno2, 3)} кг/ГДж — удельный выброс оксидов азота на 1 ГДж тепла, определенный по графику Рис. 6.2 (кривая №${input.no2CurveGroup}, рисунок 3.2) при Q_p = ${fmtNum(section3.QpMw, 2)} МВт;`,
              `β = ${fmtNum(input.betaNo2, 2)} — степень снижения выбросов NO₂ за счет технических решений (с. 480).`,
            ]}
            substitutionEquation={
              <>
                <i>Q</i>
                <sub>p</sub> ={' '}
                <Frac
                  num={
                    <>
                      {fmtNum(input.Qn, 2)} · 10<sup>3</sup> · {fmtNum(input.BtYearTons, 0)} · 10<sup>3</sup>
                    </>
                  }
                  den={<>3600 · {fmtNum(input.tauHours, 0)}</>}
                />{' '}
                = <b>{fmtNum(section3.QpKw, 0)} кВт</b> ({fmtNum(section3.QpMw, 3)} МВт) ; &nbsp;&nbsp; <i>M</i>
                <sub>
                  NO<sub>2</sub>
                </sub>{' '}
                = 0,001 · {fmtNum(section3.BsGs, 2)} · {fmtNum(input.Qn, 2)} · {fmtNum(section3.effectiveKno2, 3)} · (1
                − {fmtNum(input.betaNo2, 2)}) = <b>{fmtNum(section3.mNo2Gs, 2)} г/с</b> (
                <b>{fmtNum(section3.mNo2TonsYear, 2)} т/год</b>)
              </>
            }
          />

          {/* Чертеж 3.2 — График определения K_NO2 по рис. 6.2 */}
          <Drawing3_2_Kno2Graph result={result} />
        </section>

        {/* Раздел 4 */}
        <section id="sec-4" className="space-y-4 pt-2">
          <h2 className="text-base font-bold uppercase tracking-tight border-b border-slate-200 pb-1.5">
            4. Анализ выбросов загрязняющих веществ, группа суммации и расчет НДВ
          </h2>

          <GostEquationBlock
            eqNo="4.1"
            title="4.1 Объемный расход дымовых газов L_д и концентрации примесей C_i на выходе из трубы"
            source="Хрусталев Б.М., с. 496, формулы (6.56)–(6.57)"
            symbolicEquation={
              <>
                <i>L</i>
                <sub>д</sub> = <i>α</i> · <i>L</i>
                <sub>г</sub>
                <sup>0</sup> ·{' '}
                <Frac
                  num={
                    <>
                      <i>T</i>
                      <sub>д</sub>
                    </>
                  }
                  den={
                    <>
                      273 + <i>t</i>
                      <sub>н.у.</sub>
                    </>
                  }
                />{' '}
                · <i>B</i>
                <sub>с</sub> · 10<sup>−3</sup> [м³/с] ; &nbsp;&nbsp; <i>C</i>
                <sub>i</sub> ={' '}
                <Frac
                  num={
                    <>
                      <i>M</i>
                      <sub>i</sub>
                    </>
                  }
                  den={
                    <>
                      <i>L</i>
                      <sub>д</sub>
                    </>
                  }
                />{' '}
                [г/м³]
              </>
            }
            legend={[
              `где α = ${fmtNum(input.alphaAir, 2)} — коэффициент избытка воздуха (Таблица 6.14, с. 479);`,
              `L_г^0 = ${fmtNum(input.L0g, 2)} м³/кг — теоретический объем сухих дымовых газов при нормальных условиях (Таблица 6.12, с. 475);`,
              `T_д = 273 + t_д = 273 + ${fmtNum(input.tGas, 0)} = ${fmtNum(section4.TgasK, 0)} К — абсолютная температура уходящих дымовых газов;`,
              `273 + t_н.у. = 273 + 20 = 293 К — абсолютная температура при нормальных условиях (t_н.у. = 20 °C);`,
              `B_с · 10⁻³ = ${fmtNum(section3.BsKgs, 5)} кг/с — секундный расход топлива в кг/с; M_i — массовый выброс i-го вещества, г/с.`,
            ]}
            substitutionEquation={
              <>
                <i>L</i>
                <sub>д</sub> = {fmtNum(input.alphaAir, 2)} · {fmtNum(input.L0g, 2)} ·{' '}
                <Frac num={fmtNum(section4.TgasK, 0)} den={293} /> · {fmtNum(section3.BsKgs, 5)} ={' '}
                <b>{fmtNum(section4.LdM3s, 2)} м³/с</b> ; &nbsp; <i>C</i>
                <sub>тв</sub> = <Frac num={fmtNum(ashRow.mGs, 2)} den={fmtNum(section4.LdM3s, 2)} /> ={' '}
                <b>{fmtNum(ashRow.cExitGm3, 4)} г/м³</b> ; &nbsp; <i>C</i>
                <sub>
                  SO<sub>2</sub>
                </sub>{' '}
                = <Frac num={fmtNum(so2Row.mGs, 2)} den={fmtNum(section4.LdM3s, 2)} /> ={' '}
                <b>{fmtNum(so2Row.cExitGm3, 4)} г/м³</b> ; &nbsp; <i>C</i>
                <sub>CO</sub> = <Frac num={fmtNum(coRow.mGs, 2)} den={fmtNum(section4.LdM3s, 2)} /> ={' '}
                <b>{fmtNum(coRow.cExitGm3, 4)} г/м³</b> ; &nbsp; <i>C</i>
                <sub>
                  NO<sub>2</sub>
                </sub>{' '}
                = <Frac num={fmtNum(no2Row.mGs, 2)} den={fmtNum(section4.LdM3s, 2)} /> ={' '}
                <b>{fmtNum(no2Row.cExitGm3, 4)} г/м³</b>
              </>
            }
          />

          <GostEquationBlock
            eqNo="4.2"
            title="Приведенная концентрация C_п и приведенный выброс M_п группы суммации №7 (NO₂ + SO₂)"
            source="Хрусталев Б.М., с. 497, формулы (6.58)–(6.59), Приложение 6.4"
            symbolicEquation={
              <>
                <i>C</i>
                <sub>п</sub> = <i>C</i>
                <sub>
                  NO<sub>2</sub>
                </sub>{' '}
                + <i>C</i>
                <sub>
                  SO<sub>2</sub>
                </sub>{' '}
                ·{' '}
                <Frac
                  num={
                    <>
                      ПДК
                      <sub>
                        NO<sub>2</sub>
                      </sub>
                    </>
                  }
                  den={
                    <>
                      ПДК
                      <sub>
                        SO<sub>2</sub>
                      </sub>
                    </>
                  }
                />{' '}
                [г/м³] ; &nbsp;&nbsp; <i>M</i>
                <sub>п</sub> = <i>M</i>
                <sub>
                  NO<sub>2</sub>
                </sub>{' '}
                + <i>M</i>
                <sub>
                  SO<sub>2</sub>
                </sub>{' '}
                ·{' '}
                <Frac
                  num={
                    <>
                      ПДК
                      <sub>
                        NO<sub>2</sub>
                      </sub>
                    </>
                  }
                  den={
                    <>
                      ПДК
                      <sub>
                        SO<sub>2</sub>
                      </sub>
                    </>
                  }
                />{' '}
                [г/с]
              </>
            }
            legend={[
              `где ПДК_NO2 = ${fmtNum(no2Row.pdkMr, 3)} мг/м³ — максимально разовая ПДК наиболее токсичного компонента группы суммации (диоксида азота, Приложение 6.3, с. 529);`,
              `ПДК_SO2 = ${fmtNum(so2Row.pdkMr, 2)} мг/м³ — максимально разовая ПДК диоксида серы (Приложение 6.3, с. 530).`,
            ]}
            substitutionEquation={
              <>
                <i>C</i>
                <sub>п</sub> = {fmtNum(no2Row.cExitGm3, 4)} + {fmtNum(so2Row.cExitGm3, 4)} ·{' '}
                <Frac num={fmtNum(no2Row.pdkMr, 3)} den={fmtNum(so2Row.pdkMr, 2)} /> ={' '}
                <b>{fmtNum(section4.strictGroup7.cSummationGm3, 4)} г/м³</b> ; &nbsp;&nbsp; <i>M</i>
                <sub>п</sub> = {fmtNum(section3.mNo2Gs, 2)} + {fmtNum(section3.mSo2Gs, 2)} ·{' '}
                <Frac num={fmtNum(no2Row.pdkMr, 3)} den={fmtNum(so2Row.pdkMr, 2)} /> ={' '}
                <b>{fmtNum(section4.strictGroup7.mSummationGs, 2)} г/с</b> (
                <b>{fmtNum(section4.strictGroup7.mSummationTonsYear, 2)} т/год</b>)
              </>
            }
            note={`Справочно при расширенном учете CO (NO₂ + SO₂ + CO): C_п = ${fmtNum(section4.extendedGroupWithCo.cSummationGm3, 4)} г/м³, M_п = ${fmtNum(section4.extendedGroupWithCo.mSummationGs, 2)} г/с (${fmtNum(section4.extendedGroupWithCo.mSummationTonsYear, 2)} т/год).`}
          />

          <GostEquationBlock
            eqNo="4.3"
            title="4.2 Диаметр устья дымовой трубы D и определение доминирующего вещества"
            source="Хрусталев Б.М., с. 498–499, формулы (6.60)–(6.63), Таблица 6.15"
            symbolicEquation={
              <>
                <i>D</i> ={' '}
                <Radical>
                  <Frac
                    num={
                      <>
                        4 · <i>L</i>
                        <sub>д</sub>
                      </>
                    }
                    den={
                      <>
                        <i>π</i> · <i>w</i>
                        <sub>0</sub>
                      </>
                    }
                  />
                </Radical>{' '}
                [м] ; &nbsp; <i>L</i>
                <sub>п,i</sub> ={' '}
                <Frac
                  num={
                    <>
                      10<sup>3</sup> · <i>M</i>
                      <sub>i</sub>
                    </>
                  }
                  den={
                    <>
                      ПДК<sub>мр,i</sub>
                    </>
                  }
                />{' '}
                ; &nbsp; <i>R</i>
                <sub>i</sub> ={' '}
                <Frac
                  num={<i>D</i>}
                  den={
                    <>
                      <i>H</i> + <i>D</i>
                    </>
                  }
                />{' '}
                ·{' '}
                <Frac
                  num={
                    <>
                      <i>C</i>
                      <sub>i</sub>
                    </>
                  }
                  den={
                    <>
                      ПДК<sub>мр,i</sub>
                    </>
                  }
                />{' '}
                ; &nbsp; <i>П</i>
                <sub>i</sub> = <i>L</i>
                <sub>п,i</sub> · <i>R</i>
                <sub>i</sub>
              </>
            }
            legend={[
              `где D — диаметр устья дымовой трубы, м; w_0 = ${fmtNum(input.w0, 1)} м/с — скорость выхода дымовых газов из устья; H = ${fmtNum(input.H, 1)} м — высота трубы;`,
              `L_п,i — потребный расход воздуха для разбавления выбросов до ПДК_мр,i, м³/с;`,
              `R_i — безразмерная величина (согласно Таблице 6.15, с. 499, C_i подставляется в г/м³, ПДК_мр,i — в мг/м³);`,
              `П_i = L_п,i · R_i — параметр воздействия выброса на окружающую среду, м³/с (вещество с максимальным П_i является доминирующим).`,
            ]}
            substitutionEquation={
              <>
                <i>D</i> ={' '}
                <Radical>
                  <Frac num={<>4 · {fmtNum(section4.LdM3s, 2)}</>} den={<>3,1416 · {fmtNum(input.w0, 1)}</>} />
                </Radical>{' '}
                = <b>{fmtNum(section4.D, 2)} м</b> ; &nbsp; <i>П</i>
                <sub>тв</sub> = <b>{fmtNum(ashRow.piImpactG, 2)}</b> ; &nbsp; <i>П</i>
                <sub>
                  SO<sub>2</sub>
                </sub>{' '}
                = <b>{fmtNum(so2Row.piImpactG, 2)}</b> ; &nbsp; <i>П</i>
                <sub>CO</sub> = <b>{fmtNum(coRow.piImpactG, 2)}</b> ; &nbsp; <i>П</i>
                <sub>
                  NO<sub>2</sub>
                </sub>{' '}
                = <b>{fmtNum(no2Row.piImpactG, 2)}</b> ; &nbsp; <i>П</i>
                <sub>сум</sub> = <b>{fmtNum(sumRow.piImpactG, 2)} м³/с</b>
              </>
            }
          />

          <GostEquationBlock
            eqNo="4.4"
            title="4.3 Вспомогательные параметры ОНД-86 и нормативно допустимый выброс НДВ_i"
            source="Хрусталев Б.М., с. 499–500, формула (6.64); ОНД-86"
            symbolicEquation={
              <>
                <i>f</i> = 10<sup>3</sup> ·{' '}
                <Frac
                  num={
                    <>
                      <i>w</i>
                      <sub>0</sub>
                      <sup>2</sup> · <i>D</i>
                    </>
                  }
                  den={
                    <>
                      <i>H</i>
                      <sup>2</sup> · Δ<i>t</i>
                    </>
                  }
                />{' '}
                ; &nbsp; <i>v</i>
                <sub>м</sub> = 0,65 ·{' '}
                <Radical index={3}>
                  <Frac
                    num={
                      <>
                        <i>L</i>
                        <sub>д</sub> · Δ<i>t</i>
                      </>
                    }
                    den={<i>H</i>}
                  />
                </Radical>{' '}
                ; &nbsp; <i>m</i> ={' '}
                <Frac
                  num={1}
                  den={
                    <>
                      0,67 + 0,1<Radical><i>f</i></Radical> + 0,34<Radical index={3}><i>f</i></Radical>
                    </>
                  }
                />{' '}
                ; &nbsp; НДВ<sub>i</sub> ={' '}
                <Frac
                  num={
                    <>
                      (ПДК<sub>мр,i</sub> − <i>C</i>
                      <sub>ф,i</sub>) · <i>H</i>
                      <sup>2</sup> ·{' '}
                      <Radical index={3}>
                        <i>L</i>
                        <sub>д</sub> · Δ<i>t</i>
                      </Radical>
                    </>
                  }
                  den={
                    <>
                      <i>A</i> · <i>F</i>
                      <sub>i</sub> · <i>m</i> · <i>n</i> · <i>η</i>
                      <sub>р</sub>
                    </>
                  }
                />
              </>
            }
            legend={[
              `где Δt = t_д − t_в = ${fmtNum(input.tGas, 1)} − ${fmtNum(input.tAir, 1)} = ${fmtNum(section4.deltaT, 1)} °C — перегрев уходящих газов;`,
              `A = ${fmtNum(input.A, 0)} — коэффициент температурной стратификации атмосферы (${input.cityName});`,
              `C_ф,i = ${fmtNum(input.backgroundRatio, 2)} · ПДК_мр,i — фоновая концентрация примеси, мг/м³ (с. 499);`,
              `F_i — безразмерный коэффициент скорости оседания примеси (с. 500: для газов F = 1,0; для золы при η_з = ${fmtNum(input.etaZ, 2)} принято F_зола = ${fmtNum(section4.sedimentationFAsh, 1)});`,
              `m = ${fmtNum(section4.mCoeff, 3)}, n = ${fmtNum(section4.nCoeff, 3)} — коэффициенты условий выхода дымовых газов из устья трубы (с. 500); η_р = ${fmtNum(input.etaRelief, 2)} — коэффициент рельефа.`,
            ]}
            substitutionEquation={
              <>
                <i>f</i> = <b>{fmtNum(section4.fOnd, 3)}</b> ; &nbsp; <i>v</i>
                <sub>м</sub> = <b>{fmtNum(section4.vM, 2)} м/с</b> ; &nbsp; <i>m</i> ={' '}
                <b>{fmtNum(section4.mCoeff, 3)}</b> ; &nbsp; <i>n</i> = <b>{fmtNum(section4.nCoeff, 3)}</b> ; &nbsp; НДВ
                <sub>тв</sub> = <b>{fmtNum(ashRow.ndvGs, 2)} г/с</b> ({fmtNum(ashRow.ndvTonsYear, 2)} т/год) ; &nbsp; НДВ
                <sub>
                  SO<sub>2</sub>
                </sub>{' '}
                = <b>{fmtNum(so2Row.ndvGs, 2)} г/с</b> ; &nbsp; НДВ<sub>CO</sub> ={' '}
                <b>{fmtNum(coRow.ndvGs, 2)} г/с</b> ; &nbsp; НДВ
                <sub>
                  NO<sub>2</sub>
                </sub>{' '}
                = <b>{fmtNum(no2Row.ndvGs, 2)} г/с</b>
              </>
            }
          />

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-50">
                  <th className="border border-slate-300 px-2 py-2 text-left">Вещество (Таблица 4.1)</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">
                    ПДК<sub>мр</sub>
                  </th>
                  <th className="border border-slate-300 px-2 py-2 text-right">
                    M<sub>i</sub>, г/с
                  </th>
                  <th className="border border-slate-300 px-2 py-2 text-right">
                    C<sub>i</sub>, г/м³
                  </th>
                  <th className="border border-slate-300 px-2 py-2 text-right">
                    L<sub>п</sub>, м³/с
                  </th>
                  <th className="border border-slate-300 px-2 py-2 text-right">
                    R<sub>i</sub>
                  </th>
                  <th className="border border-slate-300 px-2 py-2 text-right">
                    П<sub>i</sub>, м³/с
                  </th>
                  <th className="border border-slate-300 px-2 py-2 text-right">
                    НДВ<sub>i</sub>, г/с
                  </th>
                  <th className="border border-slate-300 px-2 py-2 text-right">
                    НДВ&apos;<sub>i</sub>, т/год
                  </th>
                </tr>
              </thead>
              <tbody>
                {section4.pollutants.map((p) => {
                  const isDom = p.id === section4.dominantPollutant.id;
                  return (
                    <tr key={p.id} className={isDom ? 'bg-sky-50/70 font-medium' : ''}>
                      <td className="border border-slate-300 px-2 py-1.5">
                        {p.name}
                        {isDom && <span className="ml-1.5 text-[10px] text-sky-800 uppercase">[домин.]</span>}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                        {fmtNum(p.pdkMr, 3)}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                        {fmtNum(p.mGs, 2)}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                        {fmtNum(p.cExitGm3, 4)}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                        {fmtNum(p.lAirRequiredM3s, 1)}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                        {fmtNum(p.rDimensionlessG, 4)}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums font-semibold">
                        {fmtNum(p.piImpactG, 2)}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                        {fmtNum(p.ndvGs, 2)}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                        {fmtNum(p.ndvTonsYear, 2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Раздел 5 */}
        <section id="sec-5" className="space-y-4 pt-2">
          <h2 className="text-base font-bold uppercase tracking-tight border-b border-slate-200 pb-1.5">
            5. Анализ влияния объекта на окружающую среду (КОП, СЗЗ и ОНД-86)
          </h2>

          <GostEquationBlock
            eqNo="5.1"
            title="5.1 Коэффициент опасности предприятия (КОП)"
            source="Хрусталев Б.М., с. 500–501, формула (6.65)"
            symbolicEquation={
              <>
                КОП = <SumSign from="i=1" to="n" />{' '}
                <span>
                  (
                  <Frac
                    num={
                      <>
                        <i>M&apos;</i>
                        <sub>i</sub>
                      </>
                    }
                    den={
                      <>
                        ПДК<sub>сс,i</sub>
                      </>
                    }
                  />
                  )
                </span>
                <sup>
                  <i>α</i>
                  <sub>i</sub>
                </sup>
              </>
            }
            legend={[
              `где M'_i — годовой (валовой) выброс i-го загрязняющего вещества, т/год;`,
              `ПДК_сс,i — среднесуточная предельно допустимая концентрация i-го вещества, мг/м³ (Приложение 6.3, с. 529–533);`,
              `α_i — безразмерная константа класса опасности вещества (с. 500: 1 кл. — 1,7; 2 кл. [NO₂] — 1,3; 3 кл. [зола, SO₂] — 1,0; 4 кл. [CO] — 0,9).`,
            ]}
            substitutionEquation={
              <>
                КОП ={' '}
                {section5.kopRows.map((r, idx) => (
                  <React.Fragment key={r.id}>
                    {idx > 0 && ' + '}
                    <span>
                      (<Frac num={fmtNum(r.mTonsYear, 2)} den={fmtNum(r.pdkSs, 3)} />)
                    </span>
                    <sup>{fmtNum(r.alphaKop, 1)}</sup>
                  </React.Fragment>
                ))}{' '}
                = <b>{fmtNum(section5.kopTotal, 2)}</b> ({section5.kopCategory} категория, <i>l</i>
                <sub>0</sub> = {section5.szzBaseL0} м)
              </>
            }
          />

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-50">
                  <th className="border border-slate-300 px-2 py-2 text-left">Вещество (Таблица 5.1)</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">
                    M&apos;<sub>i</sub>, т/год
                  </th>
                  <th className="border border-slate-300 px-2 py-2 text-right">
                    ПДК<sub>сс</sub>, мг/м³
                  </th>
                  <th className="border border-slate-300 px-2 py-2 text-center">Класс</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">
                    α<sub>i</sub>
                  </th>
                  <th className="border border-slate-300 px-2 py-2 text-right">
                    КОП<sub>i</sub>
                  </th>
                </tr>
              </thead>
              <tbody>
                {section5.kopRows.map((r) => (
                  <tr key={r.id}>
                    <td className="border border-slate-300 px-2 py-1.5">{r.name}</td>
                    <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                      {fmtNum(r.mTonsYear, 2)}
                    </td>
                    <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                      {fmtNum(r.pdkSs, 3)}
                    </td>
                    <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">{r.hazardClass}</td>
                    <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                      {fmtNum(r.alphaKop, 1)}
                    </td>
                    <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums font-semibold">
                      {fmtNum(r.kopValue, 2)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-semibold">
                  <td colSpan={5} className="border border-slate-300 px-2 py-1.5">
                    Суммарный КОП (Категория опасности: {section5.kopCategory}, нормативная СЗЗ l<sub>0</sub> ={' '}
                    {section5.szzBaseL0} м)
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                    {fmtNum(section5.kopTotal, 2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <GostEquationBlock
            eqNo="5.2"
            title="5.2 Корректировка санитарно-защитной зоны (СЗЗ) по 8 румбам розы ветров"
            source="Хрусталев Б.М., с. 501, формула (6.66)"
            symbolicEquation={
              <>
                <i>l</i>
                <sub>p</sub> = <i>l</i>
                <sub>0</sub> ·{' '}
                <Frac
                  num={
                    <>
                      <i>P</i>
                      <sub>p</sub>
                    </>
                  }
                  den={
                    <>
                      <i>P</i>
                      <sub>0</sub>
                    </>
                  }
                />{' '}
                [м] ; &nbsp;&nbsp; <i>l</i>
                <sub>прин,p</sub> = max(<i>l</i>
                <sub>0</sub> ; <i>l</i>
                <sub>p</sub>) [м]
              </>
            }
            legend={[
              `где l_0 = ${section5.szzBaseL0} м — нормативный размер СЗЗ для предприятия ${section5.kopCategory} категории опасности;`,
              `P_p — повторяемость ветров данного румба, %; P_0 = 100 / 8 = 12,5 % — среднеарифметическая повторяемость одного румба.`,
            ]}
            substitutionEquation={
              <>
                {section5.szzDirections.map((d, idx) => (
                  <React.Fragment key={d.key}>
                    {idx > 0 && ' ;  '}
                    <i>l</i>
                    <sub>{d.label}</sub> = {section5.szzBaseL0} · <Frac num={fmtNum(d.Pp, 1)} den="12,5" /> ={' '}
                    <b>{fmtNum(d.lpCalculated, 0)} м</b>
                  </React.Fragment>
                ))}
              </>
            }
          />

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-50">
                  <th className="border border-slate-300 px-2 py-1.5 text-left">Таблица 5.2 — СЗЗ по румбам</th>
                  {section5.szzDirections.map((d) => (
                    <th key={d.key} className="border border-slate-300 px-2 py-1.5 text-center font-mono">
                      {d.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-slate-300 px-2 py-1.5">
                    Повторяемость P<sub>p</sub>, %
                  </td>
                  {section5.szzDirections.map((d) => (
                    <td key={d.key} className="border border-slate-300 px-2 py-1.5 text-center font-mono tabular-nums">
                      {fmtNum(d.Pp, 1)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="border border-slate-300 px-2 py-1.5">
                    Расчетная l<sub>p</sub> = l<sub>0</sub>·P<sub>p</sub>/12,5, м
                  </td>
                  {section5.szzDirections.map((d) => (
                    <td key={d.key} className="border border-slate-300 px-2 py-1.5 text-center font-mono tabular-nums">
                      {fmtNum(d.lpCalculated, 0)}
                    </td>
                  ))}
                </tr>
                <tr className="bg-slate-50 font-semibold">
                  <td className="border border-slate-300 px-2 py-1.5">
                    Принятая СЗЗ max(l<sub>0</sub>, l<sub>p</sub>), м
                  </td>
                  {section5.szzDirections.map((d) => (
                    <td key={d.key} className="border border-slate-300 px-2 py-1.5 text-center font-mono tabular-nums">
                      {fmtNum(d.lpAccepted, 0)}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          {/* Чертеж 5.1 — Генеральный план СЗЗ по 8 румбам */}
          <Drawing5_1_SzzPlan result={result} />

          <GostEquationBlock
            eqNo="5.3"
            title={`5.3 Расстояние до максимума X_м и максимальная приземная концентрация C_м (${section4.dominantPollutant.shortName})`}
            source="Хрусталев Б.М., с. 501–502, формулы (6.67)–(6.68); ОНД-86"
            symbolicEquation={
              <>
                <i>X</i>
                <sub>м</sub> ={' '}
                <Frac
                  num={
                    <>
                      5 − <i>F</i>
                    </>
                  }
                  den={4}
                />{' '}
                · <i>d</i> · <i>H</i> [м] ; &nbsp;&nbsp; <i>C</i>
                <sub>м</sub> ={' '}
                <Frac
                  num={
                    <>
                      <i>A</i> · <i>M</i> · <i>F</i> · <i>m</i> · <i>n</i> · <i>η</i>
                      <sub>р</sub>
                    </>
                  }
                  den={
                    <>
                      <i>H</i>
                      <sup>2</sup> ·{' '}
                      <Radical index={3}>
                        <i>L</i>
                        <sub>д</sub> · Δ<i>t</i>
                      </Radical>
                    </>
                  }
                />{' '}
                [мг/м³]
              </>
            }
            legend={[
              `где M = ${fmtNum(section4.dominantPollutant.mGs, 2)} г/с — массовый выброс доминирующего вещества (${section4.dominantPollutant.name});`,
              `F = ${fmtNum(section4.dominantPollutant.sedimentationF, 1)} — коэффициент скорости оседания доминирующего вещества;`,
              `u_м = ${fmtNum(section5.uM, 2)} м/с — опасная скорость ветра; d = ${fmtNum(section5.dCoeff, 2)} — безразмерный коэффициент (с. 502).`,
            ]}
            substitutionEquation={
              <>
                <i>X</i>
                <sub>м</sub> ={' '}
                <Frac num={<>5 − {fmtNum(section4.dominantPollutant.sedimentationF, 1)}</>} den={4} /> ·{' '}
                {fmtNum(section5.dCoeff, 2)} · {fmtNum(input.H, 1)} = <b>{fmtNum(section5.Xm, 2)} м</b> ; &nbsp;&nbsp;{' '}
                <i>C</i>
                <sub>м</sub> ={' '}
                <Frac
                  num={
                    <>
                      {fmtNum(input.A, 0)} · {fmtNum(section4.dominantPollutant.mGs, 2)} ·{' '}
                      {fmtNum(section4.dominantPollutant.sedimentationF, 1)} · {fmtNum(section4.mCoeff, 3)} ·{' '}
                      {fmtNum(section4.nCoeff, 3)} · {fmtNum(input.etaRelief, 2)}
                    </>
                  }
                  den={
                    <>
                      {fmtNum(input.H, 1)}
                      <sup>2</sup> ·{' '}
                      <Radical index={3}>
                        {fmtNum(section4.LdM3s, 2)} · {fmtNum(section4.deltaT, 1)}
                      </Radical>
                    </>
                  }
                />{' '}
                = <b>{fmtNum(section5.Cm, 4)} мг/м³</b>
              </>
            }
          />

          <GostEquationBlock
            eqNo="5.4"
            title={`Приземная концентрация в заданной точке (X = ${input.pointX} м, Y = ${input.pointY} м) с учетом фона`}
            source="Хрусталев Б.М., с. 503–505; ОНД-86"
            symbolicEquation={
              <>
                <i>C</i>
                <sub>x</sub> = <i>S</i>
                <sub>1</sub> · <i>C</i>
                <sub>м</sub> ; &nbsp; <i>t</i>
                <sub>y</sub> ={' '}
                <Frac
                  num={
                    <>
                      <i>u</i>
                      <sub>м</sub> · <i>Y</i>
                      <sup>2</sup>
                    </>
                  }
                  den={
                    <>
                      <i>X</i>
                      <sup>2</sup>
                    </>
                  }
                />{' '}
                ; &nbsp; <i>S</i>
                <sub>2</sub> ={' '}
                <Frac
                  num={1}
                  den={
                    <>
                      (1 + 5<i>t</i>
                      <sub>y</sub> + 12,8<i>t</i>
                      <sub>y</sub>
                      <sup>2</sup> + 17<i>t</i>
                      <sub>y</sub>
                      <sup>3</sup> + 45,1<i>t</i>
                      <sub>y</sub>
                      <sup>4</sup>)<sup>2</sup>
                    </>
                  }
                />{' '}
                ; &nbsp; <i>C</i>
                <sub>y</sub> = <i>S</i>
                <sub>2</sub> · <i>C</i>
                <sub>x</sub> ; &nbsp; <i>C</i>
                <sub>действ</sub> = <i>C</i>
                <sub>y</sub> + <i>C</i>
                <sub>ф</sub>
              </>
            }
            legend={[
              `где X / X_м = ${fmtNum(input.pointX, 0)} / ${fmtNum(section5.Xm, 2)} = ${fmtNum(section5.xRatio, 3)} — относительное расстояние вдоль оси факела;`,
              `S_1 = ${fmtNum(section5.S1, 4)} — безразмерный осевой коэффициент (с. 503);`,
              `t_y = ${fmtNum(section5.ty, 4)} — вспомогательный поперечный параметр; S_2 = ${fmtNum(section5.S2, 4)} — поперечный коэффициент (с. 504);`,
              `C_ф = ${fmtNum(section5.cFonDominant, 4)} мг/м³ — фоновая концентрация доминирующего вещества.`,
            ]}
            substitutionEquation={
              <>
                <i>C</i>
                <sub>x</sub> = {fmtNum(section5.S1, 4)} · {fmtNum(section5.Cm, 4)} ={' '}
                <b>{fmtNum(section5.Cx, 4)} мг/м³</b> ; &nbsp; <i>C</i>
                <sub>y</sub> = {fmtNum(section5.S2, 4)} · {fmtNum(section5.Cx, 4)} ={' '}
                <b>{fmtNum(section5.Cy, 4)} мг/м³</b> ; &nbsp; <i>C</i>
                <sub>действ</sub> = {fmtNum(section5.Cy, 4)} + {fmtNum(section5.cFonDominant, 4)} ={' '}
                <b>{fmtNum(section5.cEffectivePoint, 4)} мг/м³</b> ≤ ПДК<sub>мр</sub> ({fmtNum(section5.pdkDominant, 3)}{' '}
                мг/м³)
              </>
            }
          />

          {/* Чертеж 5.2 — Схема рассеивания факела и график C_x(X) */}
          <Drawing5_2_PlumeAxial result={result} />

          {/* Чертеж 5.3 — Поперечный профиль C_y(Y) и ситуационный план точки (X; Y) */}
          <Drawing5_3_PlumeTransverse result={result} />
        </section>

        {/* Раздел 6 */}
        <section id="sec-6" className="space-y-4 pt-2">
          <h2 className="text-base font-bold uppercase tracking-tight border-b border-slate-200 pb-1.5">
            6. Расчет экономического ущерба от загрязнения атмосферного воздуха
          </h2>

          <GostEquationBlock
            eqNo="6.1"
            title="Приведенная масса годового выброса, экономический ущерб, экологический налог и штрафы"
            source="Хрусталев Б.М., с. 483–486, формулы (6.26)–(6.34); Методика БНТУ"
            symbolicEquation={
              <>
                <i>M&apos;&apos;</i>
                <sub>i</sub> = <i>M&apos;</i>
                <sub>i</sub> · <i>A</i>
                <sub>i</sub> ; &nbsp; <i>У</i>
                <sub>i</sub> = <i>γ</i> · <i>δ</i> · <i>f</i>
                <sub>i</sub> · <i>M&apos;&apos;</i>
                <sub>i</sub> ; &nbsp; <i>У</i>
                <sub>н,i</sub> = <i>M&apos;</i>
                <sub>i</sub> · <i>n</i>
                <sub>i</sub> ; &nbsp; <i>У</i>
                <sub>ш,i</sub> = max(0 ; <i>M&apos;</i>
                <sub>i</sub> − НДВ&apos;<sub>i</sub>) · {input.fineMultiplier} · <i>n</i>
                <sub>i</sub> ; &nbsp; <i>У</i>
                <sub>пред</sub> = <SumSign /> <i>У</i>
                <sub>в,полн</sub> − <SumSign /> <i>У</i>
                <sub>ф,полн</sub>
              </>
            }
            legend={[
              `где γ = ${fmtNum(input.econGamma, 2)} у.е./усл.т — константа пересчета баллов в денежные единицы;`,
              `δ = ${fmtNum(input.econDelta, 2)} — показатель относительной опасности загрязнения воздуха над территорией города;`,
              `f_тв = ${fmtNum(input.econFAsh, 2)}, f_газы = ${fmtNum(input.econFGas, 2)} — поправки на характер рассеивания твердых частиц и газов;`,
              `A_i — показатель относительной агрессивности вещества, усл.т/т; n_i — ставка экологического налога, у.е./т.`,
            ]}
            substitutionEquation={
              <>
                Без очистки (<i>η</i>
                <sub>з</sub> = 0): <SumSign /> <i>У</i>
                <sub>в,полн</sub> = <b>{fmtNum(section6.totalPossibleDamageFull, 2)} у.е./год</b> ; &nbsp; С очисткой (
                <i>η</i>
                <sub>з</sub> = {fmtNum(input.etaZ, 2)}): <SumSign /> <i>У</i>
                <sub>ф,полн</sub> = <b>{fmtNum(section6.totalActualDamageFull, 2)} у.е./год</b> ; &nbsp; <i>У</i>
                <sub>пред</sub> = {fmtNum(section6.totalPossibleDamageFull, 2)} −{' '}
                {fmtNum(section6.totalActualDamageFull, 2)} = <b>{fmtNum(section6.preventedDamageTotal, 2)} у.е./год</b>
              </>
            }
          />

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-50">
                  <th className="border border-slate-300 px-2 py-2 text-left">Вещество</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">
                    M&apos;<sub>в</sub> (η=0)
                  </th>
                  <th className="border border-slate-300 px-2 py-2 text-right">
                    ∑У<sub>в,полн</sub>, у.е.
                  </th>
                  <th className="border border-slate-300 px-2 py-2 text-right">
                    M&apos;<sub>ф</sub> (η={fmtNum(input.etaZ, 2)})
                  </th>
                  <th className="border border-slate-300 px-2 py-2 text-right">
                    Ущерб У<sub>ф</sub>, у.е.
                  </th>
                  <th className="border border-slate-300 px-2 py-2 text-right">
                    Налог У<sub>н,ф</sub>, у.е.
                  </th>
                  <th className="border border-slate-300 px-2 py-2 text-right">
                    Штраф У<sub>ш,ф</sub>, у.е.
                  </th>
                  <th className="border border-slate-300 px-2 py-2 text-right">
                    ∑У<sub>ф,полн</sub>, у.е.
                  </th>
                </tr>
              </thead>
              <tbody>
                {section6.rows.map((r) => (
                  <tr key={r.id}>
                    <td className="border border-slate-300 px-2 py-1.5">{r.name}</td>
                    <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                      {fmtNum(r.mPossibleTons, 2)}
                    </td>
                    <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                      {fmtNum(r.totalPossibleDamage, 2)}
                    </td>
                    <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                      {fmtNum(r.mActualTons, 2)}
                    </td>
                    <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                      {fmtNum(r.damageActualU, 2)}
                    </td>
                    <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                      {fmtNum(r.taxActualUn, 2)}
                    </td>
                    <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                      {fmtNum(r.fineActualUsh, 2)}
                    </td>
                    <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums font-semibold">
                      {fmtNum(r.totalActualDamage, 2)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-semibold">
                  <td colSpan={2} className="border border-slate-300 px-2 py-1.5">
                    ИТОГО (у.е./год)
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                    {fmtNum(section6.totalPossibleDamageFull, 2)}
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">—</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                    {fmtNum(section6.sumDamageActualU, 2)}
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                    {fmtNum(section6.sumTaxActualUn, 2)}
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                    {fmtNum(section6.sumFineActualUsh, 2)}
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-right font-mono tabular-nums">
                    {fmtNum(section6.totalActualDamageFull, 2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Чертеж 6.1 — Диаграмма сопоставления ущерба */}
          <Drawing6_1_DamageComparison result={result} />
        </section>

        {/* Раздел 7 */}
        <section id="sec-7" className="space-y-4 pt-2">
          <h2 className="text-base font-bold uppercase tracking-tight border-b border-slate-200 pb-1.5">
            7. Расчет экономического эффекта от природоохранных мероприятий
          </h2>

          <GostEquationBlock
            eqNo="7.1"
            title="Мощность на собственные нужды и эксплуатационные затраты на газоочистку"
            source="Хрусталев Б.М., с. 486–487; Методика БНТУ"
            symbolicEquation={
              <>
                <i>N</i>
                <sub>у</sub> ={' '}
                <Frac
                  num={
                    <>
                      <i>L</i>
                      <sub>д</sub> · <i>P</i> · <i>k</i>
                    </>
                  }
                  den={1000}
                />{' '}
                [кВт] ; &nbsp; <i>N</i>
                <sub>г</sub> = <i>N</i>
                <sub>у</sub> · <i>τ</i> ; &nbsp; <i>З</i>
                <sub>э</sub> = <i>N</i>
                <sub>г</sub> · <i>C</i>
                <sub>эл</sub> ; &nbsp; <i>З</i>
                <sub>а</sub> = 0,027 · <i>З</i>
                <sub>кап</sub> ; &nbsp; <i>З</i>
                <sub>р</sub> = 0,0333 · <i>З</i>
                <sub>кап</sub> ; &nbsp; <i>З</i>
                <sub>тек</sub> = <i>З</i>
                <sub>э</sub> + <i>З</i>
                <sub>а</sub> + <i>З</i>
                <sub>р</sub>
              </>
            }
            legend={[
              `где L_д = ${fmtNum(section4.LdM3s, 2)} м³/с — объемный расход дымовых газов; P = ${fmtNum(input.pressureDropPa, 0)} Па — гидравлическое сопротивление золоуловителя;`,
              `k = ${fmtNum(input.fanReserveK, 2)} — коэффициент запаса мощности; C_эл = ${fmtNum(input.electricityCost, 2)} у.е./(кВт·ч) — тариф на электроэнергию;`,
              `З_кап = ${fmtNum(section7.capitalCostZkap, 2)} у.е. — капитальные затраты на золоуловитель.`,
            ]}
            substitutionEquation={
              <>
                <i>N</i>
                <sub>у</sub> ={' '}
                <Frac
                  num={
                    <>
                      {fmtNum(section4.LdM3s, 2)} · {fmtNum(input.pressureDropPa, 0)} · {fmtNum(input.fanReserveK, 2)}
                    </>
                  }
                  den={1000}
                />{' '}
                = <b>{fmtNum(section7.installedPowerNuKw, 3)} кВт</b> ; &nbsp; <i>N</i>
                <sub>г</sub> = <b>{fmtNum(section7.annualEnergyNgKwh, 1)} кВт·ч/год</b> ; &nbsp; <i>З</i>
                <sub>э</sub> = <b>{fmtNum(section7.energyCostZe, 2)} у.е.</b> ; &nbsp; <i>З</i>
                <sub>а</sub> = <b>{fmtNum(section7.amortizationCostZa, 2)} у.е.</b> ; &nbsp; <i>З</i>
                <sub>р</sub> = <b>{fmtNum(section7.repairCostZr, 2)} у.е.</b> ; &nbsp; <i>З</i>
                <sub>тек</sub> = <b>{fmtNum(section7.totalCurrentCostsZtek, 2)} у.е./год</b>
              </>
            }
          />

          <GostEquationBlock
            eqNo="7.2"
            title="Общий экономический эффект Э_о и чистая экономическая эффективность Э_х"
            source="Хрусталев Б.М., с. 487, формулы (6.35)–(6.36)"
            symbolicEquation={
              <>
                <i>Э</i>
                <sub>о</sub> = <i>У</i>
                <sub>пред</sub> − <i>З</i>
                <sub>тек</sub> [у.е./год] ; &nbsp;&nbsp; <i>Э</i>
                <sub>х</sub> = <i>Э</i>
                <sub>о</sub> − <i>З</i>
                <sub>кап</sub> · <i>k</i>
                <sub>н</sub> [у.е./год]
              </>
            }
            legend={[
              `где У_пред = ${fmtNum(section6.preventedDamageTotal, 2)} у.е./год — предотвращенный экологический ущерб (из уравнения 6.1);`,
              `З_тек = ${fmtNum(section7.totalCurrentCostsZtek, 2)} у.е./год — суммарные текущие затраты на эксплуатацию газоочистки;`,
              `k_н = ${fmtNum(input.normEfficiencyKn, 2)} — нормативный коэффициент экономической эффективности капитальных вложений (с. 487).`,
            ]}
            substitutionEquation={
              <>
                <i>Э</i>
                <sub>о</sub> = {fmtNum(section6.preventedDamageTotal, 2)} − {fmtNum(section7.totalCurrentCostsZtek, 2)}{' '}
                = <b>{fmtNum(section7.overallEconomicEffectEo, 2)} у.е./год</b> ; &nbsp;&nbsp; <i>Э</i>
                <sub>х</sub> = {fmtNum(section7.overallEconomicEffectEo, 2)} − {fmtNum(section7.capitalCostZkap, 2)} ·{' '}
                {fmtNum(input.normEfficiencyKn, 2)} = <b>{fmtNum(section7.netEconomicEfficiencyEx, 2)} у.е./год</b>
              </>
            }
          />
        </section>

        {/* Заключение и штамп ГОСТ */}
        <section id="sec-concl" className="space-y-3 pt-2">
          <h2 className="text-base font-bold uppercase tracking-tight border-b border-slate-200 pb-1.5">
            Заключение
          </h2>
          <p>
            Эколого-экономическое обоснование котельной в {input.cityName} на топливе «{input.fuelName}»
            показало, что установка золоуловителя ({input.ashCollectorName}, η<sub>з</sub> ={' '}
            {fmtNum(input.etaZ, 2)}) снижает валовой выброс твердых частиц с{' '}
            {fmtNum(section3.mAshUnpurifiedTonsYear, 2)} до {fmtNum(section3.mAshTonsYear, 2)} т/год,
            обеспечивает соблюдение норматива в расчетной точке (X = {input.pointX} м, Y = {input.pointY} м,
            C<sub>действ</sub> = {fmtNum(section5.cEffectivePoint, 4)} мг/м³ при ПДК<sub>мр</sub> ={' '}
            {fmtNum(section5.pdkDominant, 3)} мг/м³) и дает положительный чистый экономический эффект Э<sub>х</sub>{' '}
            = {fmtNum(section7.netEconomicEfficiencyEx, 2)} у.е./год.
          </p>

          {/* Штамп ГОСТ */}
          <div className="pt-4 overflow-x-auto">
            <table className="w-full text-[11px] border-collapse border border-slate-900">
              <tbody>
                <tr>
                  <td className="border border-slate-900 px-2 py-1 text-center w-12">Изм.</td>
                  <td className="border border-slate-900 px-2 py-1 text-center w-12">Лист</td>
                  <td className="border border-slate-900 px-2 py-1 text-center w-24">№ докум.</td>
                  <td className="border border-slate-900 px-2 py-1 text-center w-16">Подп.</td>
                  <td className="border border-slate-900 px-2 py-1 text-center w-16">Дата</td>
                  <td
                    rowSpan={2}
                    className="border border-slate-900 px-3 py-1 text-center font-mono font-bold text-xs"
                  >
                    {input.variantCode}
                  </td>
                  <td className="border border-slate-900 px-2 py-1 text-center w-10">Лит.</td>
                  <td className="border border-slate-900 px-2 py-1 text-center w-10">Лист</td>
                </tr>
                <tr>
                  <td className="border border-slate-900 px-2 py-1 text-center">Разраб.</td>
                  <td colSpan={2} className="border border-slate-900 px-2 py-1">
                    {input.studentName}
                  </td>
                  <td className="border border-slate-900 px-2 py-1" />
                  <td className="border border-slate-900 px-2 py-1" />
                  <td className="border border-slate-900 px-2 py-1 text-center font-semibold">У</td>
                  <td className="border border-slate-900 px-2 py-1 text-center">1</td>
                </tr>
                <tr>
                  <td className="border border-slate-900 px-2 py-1 text-center">Пров.</td>
                  <td colSpan={2} className="border border-slate-900 px-2 py-1">
                    {input.teacherName}
                  </td>
                  <td className="border border-slate-900 px-2 py-1" />
                  <td className="border border-slate-900 px-2 py-1" />
                  <td colSpan={3} className="border border-slate-900 px-2 py-1 text-center font-medium">
                    БНТУ · гр. {input.studentGroup}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </article>
    </div>
  );
};
