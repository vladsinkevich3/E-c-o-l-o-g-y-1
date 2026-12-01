import React from 'react';
import { Printer, FileSpreadsheet, FileText } from 'lucide-react';
import { CourseworkCalculationResult, fmtNum } from '../utils/calculations';
import { ExportFormatType } from '../utils/exporters';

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
            { id: 'sec-2', label: '2. Климат' },
            { id: 'sec-3', label: '3. Выбросы' },
            { id: 'sec-4', label: '4. Анализ и НДВ' },
            { id: 'sec-5', label: '5. КОП, СЗЗ, ОНД-86' },
            { id: 'sec-6', label: '6. Ущерб' },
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
            Excel
          </button>
          <button
            type="button"
            onClick={() => onRequestExport('word')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-sky-800 bg-sky-50 border border-sky-200 rounded-lg hover:bg-sky-100 transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            Word (ГОСТ)
          </button>
        </div>
      </div>

      {/* Лист пояснительной записки (оформление ГОСТ 7.32-2017) */}
      <article className="bg-white border border-slate-200 rounded-xl shadow-xs max-w-[940px] mx-auto px-6 sm:px-12 py-10 text-[13.5px] leading-relaxed text-slate-900 space-y-8">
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
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">B<sub>т</sub> / τ</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center">т/год / ч/год</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-right font-mono tabular-nums">
                    {fmtNum(input.BtYearTons, 0)} / {fmtNum(input.tauHours, 0)}
                  </td>
                  <td className="border border-slate-300 px-3 py-1.5 text-slate-600">По заданию</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 px-3 py-1.5">Влажность, зольность, сера рабочего топлива</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">W<sup>p</sup> / A<sup>p</sup> / S<sup>p</sup></td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center">%</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-right font-mono tabular-nums">
                    {fmtNum(input.Wp, 1)} / {fmtNum(input.Ap, 1)} / {fmtNum(input.Sp, 2)}
                  </td>
                  <td className="border border-slate-300 px-3 py-1.5 text-slate-600">Табл. 6.12, с. 475</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 px-3 py-1.5">Низшая теплота сгорания и объем сухих газов</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">Q<sub>н</sub><sup>p</sup> / L<sub>г</sub><sup>0</sup></td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center">МДж/кг / м³/кг</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-right font-mono tabular-nums">
                    {fmtNum(input.Qn, 2)} / {fmtNum(input.L0g, 2)}
                  </td>
                  <td className="border border-slate-300 px-3 py-1.5 text-slate-600">Табл. 6.12, с. 475</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 px-3 py-1.5">Коэффициент уноса золы, избыток воздуха, потери</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">f / α / q<sub>3</sub> / q<sub>4</sub></td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center">— / — / % / %</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-right font-mono tabular-nums">
                    {fmtNum(input.fAsh, 4)} / {fmtNum(input.alphaAir, 2)} / {fmtNum(input.q3, 2)} / {fmtNum(input.q4, 1)}
                  </td>
                  <td className="border border-slate-300 px-3 py-1.5 text-slate-600">Табл. 6.13, 6.14, с. 478–479</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 px-3 py-1.5">Золоуловитель и степень очистки</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">η<sub>з</sub></td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center">доли ед.</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-right font-mono tabular-nums">
                    {fmtNum(input.etaZ, 2)} ({input.ashCollectorName})
                  </td>
                  <td className="border border-slate-300 px-3 py-1.5 text-slate-600">Табл. 6.10, с. 471</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 px-3 py-1.5">Параметры дымовой трубы</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">H / w<sub>0</sub> / t<sub>д</sub></td>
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
            <span className="font-mono font-semibold">t<sub>в</sub> = {fmtNum(input.tAir, 1)} °C</span>,
            коэффициент рельефа местности{' '}
            <span className="font-mono font-semibold">η<sub>р</sub> = {fmtNum(input.etaRelief, 2)}</span>,
            фоновая концентрация загрязняющих веществ{' '}
            <span className="font-mono font-semibold">
              C<sub>ф,i</sub> = {fmtNum(input.backgroundRatio, 2)} · ПДК<sub>мр,i</sub>
            </span>
            . Повторяемость направлений ветра P<sub>p</sub> (%) по 8 румбам: С = {input.windRose.N}%, СВ ={' '}
            {input.windRose.NE}%, В = {input.windRose.E}%, ЮВ = {input.windRose.SE}%, Ю = {input.windRose.S}%,
            ЮЗ = {input.windRose.SW}%, З = {input.windRose.W}%, СЗ = {input.windRose.NW}%.
          </p>
        </section>

        {/* Раздел 3 */}
        <section id="sec-3" className="space-y-4 pt-2">
          <h2 className="text-base font-bold uppercase tracking-tight border-b border-slate-200 pb-1.5">
            3. Расчет количества выбросов загрязняющих веществ в атмосферу при сжигании топлива
          </h2>

          <FormulaBlock
            eqNo="3.1"
            title="Пересчет годового расхода топлива в секундный и часовой расход (Хрусталев Б.М., с. 474)"
            formula="B_с = (B_т · 10⁶) / (τ · 3600) [г/с] ;  B_ч = (B_т · 10³) / τ [кг/ч]"
            legend={[
              `где B_т = ${fmtNum(input.BtYearTons, 0)} т/год — годовой расход топлива (по заданию);`,
              `τ = ${fmtNum(input.tauHours, 0)} ч/год — годовой фонд рабочего времени котельной (по заданию);`,
              `10⁶ — перевод тонн в граммы; 3600 — число секунд в часе.`,
            ]}
            substitution={`B_с = (${fmtNum(input.BtYearTons, 0)} · 10⁶) / (${fmtNum(input.tauHours, 0)} · 3600) = ${fmtNum(section3.BsGs, 2)} г/с (${fmtNum(section3.BsKgs, 5)} кг/с; B_ч = ${fmtNum(section3.BhKgh, 2)} кг/ч).`}
          />

          <FormulaBlock
            eqNo="3.2"
            title="3.1 Выброс твердых частиц (летучей золы) [Хрусталев Б.М., с. 474, формула (6.12)]"
            formula="M_тв = B_с · A^p · f · (1 − η_з) [г/с] ;  M'_тв = M_тв · τ · 3600 · 10⁻⁶ [т/год]"
            legend={[
              `где B_с = ${fmtNum(section3.BsGs, 2)} г/с — секундный расход топлива (из ф. 3.1);`,
              `A^p = ${fmtNum(input.Ap, 1)} % — зольность рабочего топлива марки «${input.fuelMark}» (принята по Таблице 6.12, с. 475);`,
              `f = ${fmtNum(input.fAsh, 4)} — коэффициент уноса золы дымовыми газами для топки «${input.furnaceName}» (принят по Таблицам 6.13 и 6.14, с. 478–479, табличное значение уменьшено в 100 раз);`,
              `η_з = ${fmtNum(input.etaZ, 2)} — степень очистки дымовых газов в золоуловителе «${input.ashCollectorName}» (Таблица 6.10, с. 471).`,
            ]}
            substitution={`M_тв = ${fmtNum(section3.BsGs, 2)} · ${fmtNum(input.Ap, 1)} · ${fmtNum(input.fAsh, 4)} · (1 − ${fmtNum(input.etaZ, 2)}) = ${fmtNum(section3.mAshGs, 2)} г/с (${fmtNum(section3.mAshTonsYear, 2)} т/год).`}
            note={`Без золоуловителя (при η_з = 0): M_тв,0 = ${fmtNum(section3.mAshUnpurifiedGs, 2)} г/с (${fmtNum(section3.mAshUnpurifiedTonsYear, 2)} т/год). При η_з = 0,98: M_тв(0,98) = ${fmtNum(etaComparison.eta098.mAshGs, 2)} г/с (${fmtNum(etaComparison.eta098.mAshTonsYear, 2)} т/год).`}
          />

          <FormulaBlock
            eqNo="3.3"
            title="3.2 Выброс диоксида серы (SO₂) [Хрусталев Б.М., с. 478, формула (6.15)]"
            formula="M_SO2 = 0,02 · B_с · S^p · (1 − η'_SO2) · (1 − η''_SO2) [г/с] ;  M'_SO2 = M_SO2 · τ · 3600 · 10⁻⁶ [т/год]"
            legend={[
              `где 0,02 — стехиометрический коэффициент пересчета серы в SO₂ (μ_SO2 / (100 · μ_S) = 64 / 3200 = 0,02);`,
              `B_с = ${fmtNum(section3.BsGs, 2)} г/с — секундный расход топлива;`,
              `S^p = ${fmtNum(input.Sp, 2)} % — содержание серы в рабочем топливе (принято по Таблице 6.12, с. 475);`,
              `η'_SO2 = ${fmtNum(input.etaSO2Primary, 2)} — доля оксидов серы, связываемых летучей золой в котле (с. 478);`,
              `η''_SO2 = ${fmtNum(input.etaSO2Secondary, 2)} — доля оксидов серы, улавливаемых в золоуловителе попутно с твердыми частицами (для сухого аппарата η''_SO2 = 0).`,
            ]}
            substitution={`M_SO2 = 0,02 · ${fmtNum(section3.BsGs, 2)} · ${fmtNum(input.Sp, 2)} · (1 − ${fmtNum(input.etaSO2Primary, 2)}) · (1 − ${fmtNum(input.etaSO2Secondary, 2)}) = ${fmtNum(section3.mSo2Gs, 2)} г/с (${fmtNum(section3.mSo2TonsYear, 2)} т/год).`}
          />

          <FormulaBlock
            eqNo="3.4"
            title="3.3 Выброс оксида углерода (CO) [Хрусталев Б.М., с. 479, формулы (6.16) и (6.17)]"
            formula="C_CO = q_3 · R · Q_н^p [кг/т] ;  M_CO = 0,001 · B_с · C_CO · (1 − q_4 / 100) [г/с]"
            legend={[
              `где q_3 = ${fmtNum(input.q3, 2)} % — потери теплоты от химической неполноты сгорания топлива (приняты по Таблице 6.14, с. 479);`,
              `R = ${fmtNum(input.Rco, 2)} — коэффициент, учитывающий долю потери теплоты q_3 за счет наличия оксида углерода CO (с. 479: для твердого топлива R = 1,0; для мазута 0,65; для газа 0,5);`,
              `Q_н^p = ${fmtNum(input.Qn, 2)} МДж/кг — низшая теплота сгорания рабочего топлива (Таблица 6.12, с. 475);`,
              `q_4 = ${fmtNum(input.q4, 2)} % — потери теплоты от механической неполноты сгорания топлива (Таблица 6.14, с. 479).`,
            ]}
            substitution={`C_CO = ${fmtNum(input.q3, 2)} · ${fmtNum(input.Rco, 2)} · ${fmtNum(input.Qn, 2)} = ${fmtNum(section3.cCoKgTon, 2)} кг/т;  M_CO = 0,001 · ${fmtNum(section3.BsGs, 2)} · ${fmtNum(section3.cCoKgTon, 2)} · (1 − ${fmtNum(input.q4, 1)} / 100) = ${fmtNum(section3.mCoGs, 2)} г/с (${fmtNum(section3.mCoTonsYear, 2)} т/год).`}
          />

          <FormulaBlock
            eqNo="3.5"
            title="3.4 Тепловая мощность топки Q_p и выброс диоксида азота (NO₂) [Хрусталев Б.М., с. 480–481, ф. (6.18), Рис. 6.2]"
            formula="Q_p = (Q_н^p · 10³ · B_т · 10³) / (3600 · τ) [кВт] ;  M_NO2 = 0,001 · B_с · Q_н^p · K_NO2 · (1 − β) [г/с]"
            legend={[
              `где Q_p = ${fmtNum(section3.QpKw, 0)} кВт (${fmtNum(section3.QpMw, 3)} МВт) — тепловая мощность топки котла;`,
              `K_NO2 = ${fmtNum(section3.effectiveKno2, 3)} кг/ГДж — удельный выброс оксидов азота на 1 ГДж тепла, определенный по графику Рис. 6.2 (Хрусталев Б.М., с. 480, кривая №${input.no2CurveGroup}) при Q_p = ${fmtNum(section3.QpMw, 2)} МВт;`,
              `β = ${fmtNum(input.betaNo2, 2)} — степень снижения выбросов NO₂ за счет технических решений (при отсутствии специальных мероприятий β = 0).`,
            ]}
            substitution={`Q_p = (${fmtNum(input.Qn, 2)} · 10³ · ${fmtNum(input.BtYearTons, 0)} · 10³) / (3600 · ${fmtNum(input.tauHours, 0)}) = ${fmtNum(section3.QpKw, 0)} кВт;  M_NO2 = 0,001 · ${fmtNum(section3.BsGs, 2)} · ${fmtNum(input.Qn, 2)} · ${fmtNum(section3.effectiveKno2, 3)} · (1 − ${fmtNum(input.betaNo2, 2)}) = ${fmtNum(section3.mNo2Gs, 2)} г/с (${fmtNum(section3.mNo2TonsYear, 2)} т/год).`}
          />
        </section>

        {/* Раздел 4 */}
        <section id="sec-4" className="space-y-4 pt-2">
          <h2 className="text-base font-bold uppercase tracking-tight border-b border-slate-200 pb-1.5">
            4. Анализ выбросов загрязняющих веществ, группа суммации и расчет НДВ
          </h2>

          <FormulaBlock
            eqNo="4.1"
            title="4.1 Объемный расход дымовых газов L_д и концентрации примесей C_i [Хрусталев Б.М., с. 496, ф. (6.56)–(6.57)]"
            formula="L_д = α · L_г^0 · (T_д / (273 + t_н.у.)) · B_с · 10⁻³ [м³/с] ;  C_i = M_i / L_д [г/м³]"
            legend={[
              `где α = ${fmtNum(input.alphaAir, 2)} — коэффициент избытка воздуха (Таблица 6.14, с. 479);`,
              `L_г^0 = ${fmtNum(input.L0g, 2)} м³/кг — теоретический объем сухих дымовых газов (Таблица 6.12, с. 475);`,
              `T_д = 273 + t_д = 273 + ${fmtNum(input.tGas, 0)} = ${fmtNum(section4.TgasK, 0)} К — абсолютная температура дымовых газов на выходе из трубы;`,
              `273 + t_н.у. = 273 + 20 = 293 К — абсолютная температура при нормальных условиях;`,
              `B_с · 10⁻³ = ${fmtNum(section3.BsKgs, 5)} кг/с — расход топлива в кг/с; M_i — массовый выброс i-го вещества, г/с.`,
            ]}
            substitution={`L_д = ${fmtNum(input.alphaAir, 2)} · ${fmtNum(input.L0g, 2)} · (${fmtNum(section4.TgasK, 0)} / 293) · ${fmtNum(section3.BsKgs, 5)} = ${fmtNum(section4.LdM3s, 2)} м³/с;  C_тв = ${fmtNum(ashRow.mGs, 2)}/${fmtNum(section4.LdM3s, 2)} = ${fmtNum(ashRow.cExitGm3, 4)} г/м³;  C_SO2 = ${fmtNum(so2Row.mGs, 2)}/${fmtNum(section4.LdM3s, 2)} = ${fmtNum(so2Row.cExitGm3, 4)} г/м³;  C_CO = ${fmtNum(coRow.mGs, 2)}/${fmtNum(section4.LdM3s, 2)} = ${fmtNum(coRow.cExitGm3, 4)} г/м³;  C_NO2 = ${fmtNum(no2Row.mGs, 2)}/${fmtNum(section4.LdM3s, 2)} = ${fmtNum(no2Row.cExitGm3, 4)} г/м³.`}
          />

          <FormulaBlock
            eqNo="4.2"
            title="Группа суммации №7 (NO₂ + SO₂), приведенная к диоксиду азота [Хрусталев Б.М., с. 497, ф. (6.58)–(6.59), Прил. 6.4]"
            formula="C_п = C_NO2 + C_SO2 · (ПДК_NO2 / ПДК_SO2) [г/м³] ;  M_п = M_NO2 + M_SO2 · (ПДК_NO2 / ПДК_SO2) [г/с]"
            legend={[
              `где ПДК_NO2 = ${fmtNum(no2Row.pdkMr, 3)} мг/м³ — максимально разовая ПДК наиболее токсичного компонента группы суммации (диоксида азота, Приложение 6.3, с. 529);`,
              `ПДК_SO2 = ${fmtNum(so2Row.pdkMr, 2)} мг/м³ — максимально разовая ПДК диоксида серы (Приложение 6.3, с. 530);`,
              `ПДК_CO = ${fmtNum(coRow.pdkMr, 1)} мг/м³ — максимально разовая ПДК оксида углерода (Приложение 6.3, с. 530).`,
            ]}
            substitution={`C_п(NO2+SO2) = ${fmtNum(no2Row.cExitGm3, 4)} + ${fmtNum(so2Row.cExitGm3, 4)} · (${fmtNum(no2Row.pdkMr, 3)} / ${fmtNum(so2Row.pdkMr, 2)}) = ${fmtNum(section4.strictGroup7.cSummationGm3, 4)} г/м³ ;  M_п(NO2+SO2) = ${fmtNum(section3.mNo2Gs, 2)} + ${fmtNum(section3.mSo2Gs, 2)} · (${fmtNum(no2Row.pdkMr, 3)} / ${fmtNum(so2Row.pdkMr, 2)}) = ${fmtNum(section4.strictGroup7.mSummationGs, 2)} г/с (${fmtNum(section4.strictGroup7.mSummationTonsYear, 2)} т/год).`}
            note={`При расширенном учете CO (NO₂ + SO₂ + CO): C_п = ${fmtNum(section4.extendedGroupWithCo.cSummationGm3, 4)} г/м³, M_п = ${fmtNum(section4.extendedGroupWithCo.mSummationGs, 2)} г/с (${fmtNum(section4.extendedGroupWithCo.mSummationTonsYear, 2)} т/год).`}
          />

          <FormulaBlock
            eqNo="4.3"
            title="4.2 Определение доминирующего вещества [Хрусталев Б.М., с. 498–499, ф. (6.60)–(6.63), Табл. 6.15]"
            formula="D = √((4 · L_д) / (π · w_0)) ;  L_п,i = (10³ · M_i) / ПДК_мр,i ;  R_i = (D / (H + D)) · (C_i / ПДК_мр,i) ;  П_i = L_п,i · R_i"
            legend={[
              `где D — диаметр устья дымовой трубы, м; w_0 = ${fmtNum(input.w0, 1)} м/с — скорость выхода дымовых газов; H = ${fmtNum(input.H, 1)} м — высота трубы;`,
              `L_п,i — потребный расход воздуха для разбавления выбросов до ПДК_мр,i, м³/с;`,
              `R_i — безразмерная величина (в соответствии с Таблицей 6.15, с. 499, концентрация C_i подставляется в г/м³, а ПДК_мр,i — в мг/м³);`,
              `П_i = L_п,i · R_i — параметр воздействия выброса на окружающую среду, м³/с (вещество с максимальным П_i является доминирующим).`,
            ]}
            substitution={`D = √((4 · ${fmtNum(section4.LdM3s, 2)}) / (3,1416 · ${fmtNum(input.w0, 1)})) = ${fmtNum(section4.D, 2)} м;  П_тв = ${fmtNum(ashRow.piImpactG, 2)} м³/с;  П_SO2 = ${fmtNum(so2Row.piImpactG, 2)} м³/с;  П_CO = ${fmtNum(coRow.piImpactG, 2)} м³/с;  П_NO2 = ${fmtNum(no2Row.piImpactG, 2)} м³/с;  П_сум = ${fmtNum(sumRow.piImpactG, 2)} м³/с.`}
          />

          <FormulaBlock
            eqNo="4.4"
            title="4.3 Определение нормативно допустимого выброса НДВ_i [Хрусталев Б.М., с. 499–500, ф. (6.64); ОНД-86]"
            formula="Δt = t_д − t_в ; f = 10³·(w_0²·D)/(H²·Δt) ; v_м = 0,65·∛((L_д·Δt)/H) ; m = 1/(0,67+0,1√f+0,34∛f) ; НДВ_i = ((ПДК_мр,i − C_ф,i)·H²·∛(L_д·Δt)) / (A·F_i·m·n·η_р)"
            legend={[
              `где A = ${fmtNum(input.A, 0)} — коэффициент температурной стратификации атмосферы (${input.cityName});`,
              `C_ф,i = ${fmtNum(input.backgroundRatio, 2)} · ПДК_мр,i — фоновая концентрация примеси, мг/м³ (с. 499);`,
              `F_i — коэффициент оседания примеси (с. 500: для газов F = 1,0; для золы при η_з = ${fmtNum(input.etaZ, 2)} принято F_зола = ${fmtNum(section4.sedimentationFAsh, 1)});`,
              `m = ${fmtNum(section4.mCoeff, 3)}, n = ${fmtNum(section4.nCoeff, 3)} — безразмерные коэффициенты условий выхода газов из трубы (с. 500);`,
              `η_р = ${fmtNum(input.etaRelief, 2)} — коэффициент рельефа местности.`,
            ]}
            substitution={`Δt = ${fmtNum(section4.deltaT, 1)} °C; f = ${fmtNum(section4.fOnd, 3)}; v_м = ${fmtNum(section4.vM, 2)} м/с; m = ${fmtNum(section4.mCoeff, 3)}; n = ${fmtNum(section4.nCoeff, 3)};  НДВ_тв = ${fmtNum(ashRow.ndvGs, 2)} г/с (${fmtNum(ashRow.ndvTonsYear, 2)} т/год);  НДВ_SO2 = ${fmtNum(so2Row.ndvGs, 2)} г/с;  НДВ_CO = ${fmtNum(coRow.ndvGs, 2)} г/с;  НДВ_NO2 = ${fmtNum(no2Row.ndvGs, 2)} г/с.`}
          />

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-50">
                  <th className="border border-slate-300 px-2 py-2 text-left">Вещество (Таблица 4.1)</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">ПДК<sub>мр</sub></th>
                  <th className="border border-slate-300 px-2 py-2 text-right">M<sub>i</sub>, г/с</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">C<sub>i</sub>, г/м³</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">L<sub>п</sub>, м³/с</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">R<sub>i</sub></th>
                  <th className="border border-slate-300 px-2 py-2 text-right">П<sub>i</sub>, м³/с</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">НДВ<sub>i</sub>, г/с</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">НДВ'<sub>i</sub>, т/год</th>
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

          <FormulaBlock
            eqNo="5.1"
            title="5.1 Коэффициент опасности предприятия КОП [Хрусталев Б.М., с. 500–501, формула (6.65)]"
            formula="КОП = ∑ (M'_i / ПДК_сс,i)^(α_i)"
            legend={[
              `где M'_i — годовой выброс i-го загрязняющего вещества, т/год;`,
              `ПДК_сс,i — среднесуточная ПДК i-го вещества, мг/м³ (Приложение 6.3, с. 529–533);`,
              `α_i — безразмерная константа класса опасности (с. 500: 1 кл. — 1,7; 2 кл. [NO₂] — 1,3; 3 кл. [зола, SO₂] — 1,0; 4 кл. [CO] — 0,9).`,
            ]}
            substitution={
              section5.kopRows
                .map(
                  (r) =>
                    `КОП(${r.name}) = (${fmtNum(r.mTonsYear, 2)} / ${fmtNum(r.pdkSs, 3)})^${fmtNum(r.alphaKop, 1)} = ${fmtNum(r.kopValue, 2)}`
                )
                .join(';  ') +
              `  ⇒  Суммарный КОП = ${fmtNum(section5.kopTotal, 2)} (${section5.kopCategory} категория опасности, базовая СЗЗ l_0 = ${section5.szzBaseL0} м).`
            }
          />

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-50">
                  <th className="border border-slate-300 px-2 py-2 text-left">Вещество (Таблица 5.1)</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">M'<sub>i</sub>, т/год</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">ПДК<sub>сс</sub>, мг/м³</th>
                  <th className="border border-slate-300 px-2 py-2 text-center">Класс</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">α<sub>i</sub></th>
                  <th className="border border-slate-300 px-2 py-2 text-right">КОП<sub>i</sub></th>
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
                    <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">
                      {r.hazardClass}
                    </td>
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

          <FormulaBlock
            eqNo="5.2"
            title="5.2 Корректировка санитарно-защитной зоны (СЗЗ) по 8 румбам [Хрусталев Б.М., с. 501, ф. (6.66)]"
            formula="l_p = l_0 · (P_p / P_0) [м]"
            legend={[
              `где l_0 = ${section5.szzBaseL0} м — нормативный размер СЗЗ для ${section5.kopCategory} категории опасности;`,
              `P_p — повторяемость ветров данного румба, %; P_0 = 100 / 8 = 12,5 % — средняя повторяемость одного румба.`,
            ]}
            substitution={section5.szzDirections
              .map(
                (d) =>
                  `l_${d.label} = ${section5.szzBaseL0} · (${fmtNum(d.Pp, 1)} / 12,5) = ${fmtNum(d.lpCalculated, 1)} м (принято ${fmtNum(d.lpAccepted, 0)} м)`
              )
              .join(';  ')}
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
                  <td className="border border-slate-300 px-2 py-1.5">Повторяемость P<sub>p</sub>, %</td>
                  {section5.szzDirections.map((d) => (
                    <td key={d.key} className="border border-slate-300 px-2 py-1.5 text-center font-mono tabular-nums">
                      {fmtNum(d.Pp, 1)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="border border-slate-300 px-2 py-1.5">Расчетная l<sub>p</sub> = l<sub>0</sub>·P<sub>p</sub>/12,5, м</td>
                  {section5.szzDirections.map((d) => (
                    <td key={d.key} className="border border-slate-300 px-2 py-1.5 text-center font-mono tabular-nums">
                      {fmtNum(d.lpCalculated, 0)}
                    </td>
                  ))}
                </tr>
                <tr className="bg-slate-50 font-semibold">
                  <td className="border border-slate-300 px-2 py-1.5">Принятая СЗЗ max(l<sub>0</sub>, l<sub>p</sub>), м</td>
                  {section5.szzDirections.map((d) => (
                    <td key={d.key} className="border border-slate-300 px-2 py-1.5 text-center font-mono tabular-nums">
                      {fmtNum(d.lpAccepted, 0)}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <FormulaBlock
            eqNo="5.3"
            title={`5.3 Приземная концентрация доминирующего вещества (${section4.dominantPollutant.shortName}) в точке (X = ${input.pointX} м, Y = ${input.pointY} м) [Хрусталев Б.М., с. 501–505, ф. (6.67)–(6.68); ОНД-86]`}
            formula="X_м = ((5 − F)/4)·d·H ; C_м = (A·M·F·m·n·η_р)/(H²·∛(L_д·Δt)) ; C_x = S_1·C_м ; C_y = S_2·C_x ; C_действ = C_y + C_ф"
            legend={[
              `где M = ${fmtNum(section4.dominantPollutant.mGs, 2)} г/с — выброс доминирующего вещества; F = ${fmtNum(section4.dominantPollutant.sedimentationF, 1)} — коэффициент оседания;`,
              `u_м = ${fmtNum(section5.uM, 2)} м/с — опасная скорость ветра; d = ${fmtNum(section5.dCoeff, 2)} — безразмерный коэффициент (с. 502);`,
              `X_м = ${fmtNum(section5.Xm, 2)} м — расстояние до точки максимальной концентрации C_м = ${fmtNum(section5.Cm, 4)} мг/м³;`,
              `S_1 = ${fmtNum(section5.S1, 4)} — осевой коэффициент при X / X_м = ${fmtNum(section5.xRatio, 3)} (с. 503);`,
              `S_2 = ${fmtNum(section5.S2, 4)} — поперечный коэффициент при t_y = ${fmtNum(section5.ty, 4)} (с. 504); C_ф = ${fmtNum(section5.cFonDominant, 4)} мг/м³ — фоновая концентрация.`,
            ]}
            substitution={`X_м = ((5 − ${fmtNum(section4.dominantPollutant.sedimentationF, 1)})/4) · ${fmtNum(section5.dCoeff, 2)} · ${fmtNum(input.H, 1)} = ${fmtNum(section5.Xm, 1)} м;  C_м = ${fmtNum(section5.Cm, 4)} мг/м³;  C_x = ${fmtNum(section5.S1, 4)} · ${fmtNum(section5.Cm, 4)} = ${fmtNum(section5.Cx, 4)} мг/м³;  C_y = ${fmtNum(section5.S2, 4)} · ${fmtNum(section5.Cx, 4)} = ${fmtNum(section5.Cy, 4)} мг/м³;  C_действ = ${fmtNum(section5.Cy, 4)} + ${fmtNum(section5.cFonDominant, 4)} = ${fmtNum(section5.cEffectivePoint, 4)} мг/м³ (ПДК_мр = ${fmtNum(section5.pdkDominant, 3)} мг/м³ — ${section5.isPointCompliant ? 'норма соблюдена' : 'ПРЕВЫШЕНИЕ ПДК'}).`}
          />
        </section>

        {/* Раздел 6 */}
        <section id="sec-6" className="space-y-4 pt-2">
          <h2 className="text-base font-bold uppercase tracking-tight border-b border-slate-200 pb-1.5">
            6. Расчет экономического ущерба от загрязнения атмосферного воздуха
          </h2>

          <FormulaBlock
            eqNo="6.1"
            title="Расчет приведенной массы выбросов, ущерба, экологического налога и штрафов [Хрусталев Б.М., с. 483–486; Методика БНТУ]"
            formula="M''_i = M'_i · A_i ;  У_i = γ · δ · f_i · M''_i ;  У_н,i = M'_i · n_i ;  У_ш,i = max(0; M'_i − НДВ'_i) · 15 · n_i ;  У_пред = ∑У_в,полн − ∑У_ф,полн"
            legend={[
              `где γ = ${fmtNum(input.econGamma, 2)} у.е./усл.т — константа пересчета баллов в денежные единицы;`,
              `δ = ${fmtNum(input.econDelta, 2)} — показатель относительной опасности загрязнения воздуха над территорией города;`,
              `f_тв = ${fmtNum(input.econFAsh, 2)}, f_газы = ${fmtNum(input.econFGas, 2)} — поправки на характер рассеивания твердых частиц и газов;`,
              `A_i — показатель относительной агрессивности вещества, усл.т/т; n_i — ставка экологического налога, у.е./т.`,
            ]}
            substitution={`Без очистки (η_з = 0): ∑У_в,полн = ${fmtNum(section6.totalPossibleDamageFull, 2)} у.е./год;  С очисткой (η_з = ${fmtNum(input.etaZ, 2)}): ∑У_ф,полн = ${fmtNum(section6.totalActualDamageFull, 2)} у.е./год;  Предотвращенный ущерб У_пред = ${fmtNum(section6.totalPossibleDamageFull, 2)} − ${fmtNum(section6.totalActualDamageFull, 2)} = ${fmtNum(section6.preventedDamageTotal, 2)} у.е./год.`}
          />

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-50">
                  <th className="border border-slate-300 px-2 py-2 text-left">Вещество</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">M'<sub>в</sub> (η=0)</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">∑У<sub>в,полн</sub>, у.е.</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">M'<sub>ф</sub> (η={fmtNum(input.etaZ, 2)})</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">Ущерб У<sub>ф</sub>, у.е.</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">Налог У<sub>н,ф</sub>, у.е.</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">Штраф У<sub>ш,ф</sub>, у.е.</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">∑У<sub>ф,полн</sub>, у.е.</th>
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
        </section>

        {/* Раздел 7 */}
        <section id="sec-7" className="space-y-4 pt-2">
          <h2 className="text-base font-bold uppercase tracking-tight border-b border-slate-200 pb-1.5">
            7. Расчет экономического эффекта от природоохранных мероприятий
          </h2>

          <FormulaBlock
            eqNo="7.1"
            title="Затраты на электроэнергию, амортизацию и ремонт газоочистки [Хрусталев Б.М., с. 486–487; Методика БНТУ]"
            formula="N_у = (L_д·P·k)/1000 ; N_г = N_у·τ ; З_э = N_г·C_эл ; З_а = 0,027·З_кап ; З_р = 0,0333·З_кап ; З_тек = З_э + З_а + З_р"
            legend={[
              `где L_д = ${fmtNum(section4.LdM3s, 2)} м³/с — объемный расход дымовых газов; P = ${fmtNum(input.pressureDropPa, 0)} Па — потеря давления в аппарате очистки;`,
              `k = ${fmtNum(input.fanReserveK, 2)} — коэффициент запаса мощности; C_эл = ${fmtNum(input.electricityCost, 2)} у.е./(кВт·ч) — тариф на электроэнергию;`,
              `З_кап = ${fmtNum(section7.capitalCostZkap, 2)} у.е. — капитальные затраты на золоуловитель.`,
            ]}
            substitution={`N_у = (${fmtNum(section4.LdM3s, 2)} · ${fmtNum(input.pressureDropPa, 0)} · ${fmtNum(input.fanReserveK, 2)}) / 1000 = ${fmtNum(section7.installedPowerNuKw, 3)} кВт; N_г = ${fmtNum(section7.annualEnergyNgKwh, 1)} кВт·ч/год; З_э = ${fmtNum(section7.energyCostZe, 2)} у.е.; З_а = ${fmtNum(section7.amortizationCostZa, 2)} у.е.; З_р = ${fmtNum(section7.repairCostZr, 2)} у.е.; З_тек = ${fmtNum(section7.totalCurrentCostsZtek, 2)} у.е./год.`}
          />

          <FormulaBlock
            eqNo="7.2"
            title="Общий экономический эффект Э_о и чистая экономическая эффективность Э_х [Хрусталев Б.М., с. 487, ф. (6.35)–(6.36)]"
            formula="Э_о = У_пред − З_тек [у.е./год] ;  Э_х = Э_о − З_кап · k_н [у.е./год]"
            legend={[
              `где У_пред = ${fmtNum(section6.preventedDamageTotal, 2)} у.е./год — предотвращенный экологический ущерб (из ф. 6.1);`,
              `З_тек = ${fmtNum(section7.totalCurrentCostsZtek, 2)} у.е./год — суммарные текущие затраты на эксплуатацию газоочистки;`,
              `k_н = ${fmtNum(input.normEfficiencyKn, 2)} — нормативный коэффициент экономической эффективности капитальных вложений (с. 487).`,
            ]}
            substitution={`Э_о = ${fmtNum(section6.preventedDamageTotal, 2)} − ${fmtNum(section7.totalCurrentCostsZtek, 2)} = ${fmtNum(section7.overallEconomicEffectEo, 2)} у.е./год ;  Э_х = ${fmtNum(section7.overallEconomicEffectEo, 2)} − ${fmtNum(section7.capitalCostZkap, 2)} · ${fmtNum(input.normEfficiencyKn, 2)} = ${fmtNum(section7.netEconomicEfficiencyEx, 2)} у.е./год.`}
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

interface FormulaBlockProps {
  eqNo: string;
  title: string;
  formula: string;
  legend?: string[];
  substitution: string;
  note?: string;
}

const FormulaBlock: React.FC<FormulaBlockProps> = ({
  eqNo,
  title,
  formula,
  legend,
  substitution,
  note,
}) => (
  <div className="bg-slate-50/80 border border-slate-200 rounded-lg px-4 py-3 space-y-2">
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs font-semibold text-slate-900">{title}</span>
      <span className="text-[11px] font-mono text-slate-400">({eqNo})</span>
    </div>
    <div className="font-mono text-xs text-sky-900 bg-white border border-slate-200/80 rounded px-3 py-1.5 font-semibold">
      {formula}
    </div>
    {legend && legend.length > 0 && (
      <div className="text-xs text-slate-600 space-y-0.5 pl-2 border-l-2 border-slate-300">
        {legend.map((line, i) => (
          <div key={i}>{line}</div>
        ))}
      </div>
    )}
    <div className="font-mono tabular-nums text-xs text-slate-900 bg-white/70 rounded px-2.5 py-1.5 border border-slate-200/60 leading-relaxed">
      {substitution}
    </div>
    {note && <div className="text-[11px] text-slate-500 pt-0.5">{note}</div>}
  </div>
);
