import React from 'react';
import {
  BookOpen,
  HelpCircle,
  User,
  Send,
  CheckCircle2,
  Calculator,
  LineChart,
  FileText,
  ArrowRight,
} from 'lucide-react';

interface InstructionFaqPanelProps {
  onStartCalculation?: () => void;
  onOpenCharts?: () => void;
  onOpenReport?: () => void;
}

export const InstructionFaqPanel: React.FC<InstructionFaqPanelProps> = ({
  onStartCalculation,
  onOpenCharts,
  onOpenReport,
}) => {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Блок об авторе / создателе приложения */}
      <section className="bg-white border border-sky-200 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-sky-700 text-white flex items-center justify-center shrink-0 font-bold text-sm">
              <User className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-sky-700">
                Разработчик и создатель приложения
              </div>
              <h2 className="text-base font-bold text-slate-950 mt-0.5">
                Синькевич Владислав Андреевич (Синькевич Владислаф Андреевич), ст. гр. 11004224
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Белорусский национальный технический университет (БНТУ) · Факультет энергетического строительства
              </p>
            </div>
          </div>

          <a
            href="https://t.me/w_e_r_t_y_1"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold transition-colors shrink-0 self-start sm:self-center"
          >
            <Send className="w-3.5 h-3.5" />
            <span>tg: @w_e_r_t_y_1</span>
          </a>
        </div>

        {onStartCalculation && (
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-600">
              Ознакомьтесь с инструкцией ниже или сразу перейдите к интерактивному расчету вашего варианта:
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onStartCalculation}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>Перейти к расчету (Разделы 1–7)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              {onOpenCharts && (
                <button
                  type="button"
                  onClick={onOpenCharts}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium transition-colors"
                >
                  <LineChart className="w-3.5 h-3.5 text-teal-700" />
                  <span>Графики ОНД-86 и СЗЗ</span>
                </button>
              )}
              {onOpenReport && (
                <button
                  type="button"
                  onClick={onOpenReport}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 text-sky-700" />
                  <span>Пояснительная записка ГОСТ</span>
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Пошаговая инструкция по работе с приложением */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
          <BookOpen className="w-5 h-5 text-sky-700" />
          <div>
            <h2 className="text-base font-bold text-slate-950">
              Инструкция по выполнению расчета и работе с калькулятором
            </h2>
            <p className="text-xs text-slate-500">
              Методика главы VI учебного пособия под ред. проф. Б. М. Хрусталева (М.: АСВ, 2005), ОНД-86 и ГОСТ 7.32-2017
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <Calculator className="w-4 h-4 text-sky-700" />
              Шаг 1. Выбор варианта и таблиц
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              В левой панели выберите готовый пресет («г. Хабаровск, уголь ДМ» или «Пример БНТУ: г. Калининград, уголь ПАРШ») либо откройте окно <strong>«Справочники»</strong> и выберите свою марку топлива из Таблицы 6.12, тип топки из Таблиц 6.13–6.14 и золоуловитель из Таблицы 6.10. Все коэффициенты (<span className="font-mono">W^p, A^p, S^p, Q_н, L_г^0, f, α, q_3, q_4, η_з</span>) подставляются автоматически и доступны для ручной корректировки.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <LineChart className="w-4 h-4 text-teal-700" />
              Шаг 2. Проверка расчетов и графиков
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              На вкладке <strong>«Расчет (1–7)»</strong> приведены развернутые пошаговые вычисления каждого показателя с указанием источника формулы, расшифровкой каждой буквы и численной подстановкой. На вкладке <strong>«Графики ОНД-86 и СЗЗ»</strong> строятся кривые <span className="font-mono">K_NO2(Q_p)</span> по рис. 6.2, роза ветров с полигоном СЗЗ по 8 румбам и профили приземных концентраций <span className="font-mono">C_x(X)</span> и <span className="font-mono">C_y(Y)</span>.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <FileText className="w-4 h-4 text-emerald-700" />
              Шаг 3. Оформление записки ГОСТ
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              На вкладке <strong>«Пояснительная записка»</strong> формируется полный текст курсовой работы (Титульный лист БНТУ, Содержание, Введение, Разделы 1–7 со всеми формулами, буквами и таблицами, Заключение, Список литературы и рамка-штамп ГОСТ). Доступна прямая печать в PDF, а также выгрузка в форматы Microsoft Excel и Microsoft Word.
            </p>
          </div>
        </div>

        {/* Сводный реестр источников формул и табличных коэффициентов */}
        <div className="space-y-2.5 pt-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Откуда берутся формулы и справочные коэффициенты в расчете
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse border border-slate-200">
              <thead>
                <tr className="bg-slate-50 text-left text-slate-700">
                  <th className="border border-slate-200 px-3 py-2 font-semibold">Раздел курсовой работы</th>
                  <th className="border border-slate-200 px-3 py-2 font-semibold">Расчетные величины и коэффициенты</th>
                  <th className="border border-slate-200 px-3 py-2 font-semibold">Точный источник (учебник / норматив)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                <tr>
                  <td className="border border-slate-200 px-3 py-2 font-medium text-slate-900">
                    Раздел 1 и Раздел 2 (Исходные данные и климат)
                  </td>
                  <td className="border border-slate-200 px-3 py-2">
                    Состав и теплота сгорания топлива (<span className="font-mono">W^p, A^p, S^p, Q_н^p, L_г^0</span>); коэффициенты топки (<span className="font-mono">f, K_CO, α, q_3, q_4</span>); КПД золоуловителя (<span className="font-mono">η_з</span>); стратификация <span className="font-mono">A</span>, роза ветров <span className="font-mono">P_p</span>.
                  </td>
                  <td className="border border-slate-200 px-3 py-2">
                    Хрусталев Б.М., гл. VI: Табл. 6.10 (с. 471), Табл. 6.12 (с. 475–477), Табл. 6.13–6.14 (с. 478–479); ОНД-86 и СНиП 23-01-99*.
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-200 px-3 py-2 font-medium text-slate-900">
                    Раздел 3 (Выбросы ЗВ при сжигании топлива)
                  </td>
                  <td className="border border-slate-200 px-3 py-2">
                    Секундный расход топлива <span className="font-mono">B_с</span>; выбросы твердых частиц <span className="font-mono">M_тв</span>, диоксида серы <span className="font-mono">M_SO2</span>, оксида углерода <span className="font-mono">C_CO, M_CO</span>, тепловая мощность <span className="font-mono">Q_p</span>, удельный выброс <span className="font-mono">K_NO2</span> и выброс <span className="font-mono">M_NO2</span>.
                  </td>
                  <td className="border border-slate-200 px-3 py-2">
                    Хрусталев Б.М., гл. VI, п. 6.3.1: формулы (6.12)–(6.18), с. 474–481; график Рис. 6.2 (с. 480) для кривых 1–4.
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-200 px-3 py-2 font-medium text-slate-900">
                    Раздел 4 (Анализ выбросов, суммация, доминирующее ЗВ и НДВ)
                  </td>
                  <td className="border border-slate-200 px-3 py-2">
                    Объем дымовых газов <span className="font-mono">L_д</span>; концентрации <span className="font-mono">C_i</span>; группа суммации <span className="font-mono">C_п, M_п</span>; диаметр устья трубы <span className="font-mono">D</span>; потребный расход воздуха <span className="font-mono">L_п,i</span>; безразмерный параметр <span className="font-mono">R_i</span>; параметр <span className="font-mono">П_i</span>; параметры <span className="font-mono">Δt, f, v_м, m, n, F_i</span> и <span className="font-mono">НДВ_i</span>.
                  </td>
                  <td className="border border-slate-200 px-3 py-2">
                    Хрусталев Б.М., гл. VI, п. 6.4.1–6.4.2: формулы (6.56)–(6.64), Табл. 6.15 (с. 495–500); Прил. 6.3 (с. 529–533) и Прил. 6.4 (с. 534).
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-200 px-3 py-2 font-medium text-slate-900">
                    Раздел 5 (КОП, СЗЗ и рассеивание в точке X, Y)
                  </td>
                  <td className="border border-slate-200 px-3 py-2">
                    Коэффициент опасности предприятия <span className="font-mono">КОП</span> и категория опасности (I–IV); базовая СЗЗ <span className="font-mono">l_0</span> и расчет по 8 румбам <span className="font-mono">l_p</span>; опасная скорость ветра <span className="font-mono">u_м</span>, коэфф. <span className="font-mono">d</span>, расстояние <span className="font-mono">X_м</span>, максимум <span className="font-mono">C_м</span>, коэфф. <span className="font-mono">S_1, C_x, t_y, S_2, C_y, C_действ</span>.
                  </td>
                  <td className="border border-slate-200 px-3 py-2">
                    Хрусталев Б.М., гл. VI, п. 6.4.2: формулы (6.65)–(6.68), с. 500–505; Методика ОНД-86 (раздел 2).
                  </td>
                </tr>
                <tr>
                  <td className="border border-slate-200 px-3 py-2 font-medium text-slate-900">
                    Раздел 6 и Раздел 7 (Экономический ущерб и эффективность)
                  </td>
                  <td className="border border-slate-200 px-3 py-2">
                    Приведенная масса <span className="font-mono">M''_i = M'_i · A_i</span>; ущерб без очистки <span className="font-mono">У_в</span> и с очисткой <span className="font-mono">У_ф</span>; экологический налог <span className="font-mono">У_н</span> и штрафы <span className="font-mono">У_ш</span>; предотвращенный ущерб <span className="font-mono">У_пред</span>; мощность <span className="font-mono">N_у</span>, текущие затраты <span className="font-mono">З_тек</span>, эффект <span className="font-mono">Э_о</span> и чистая эффективность <span className="font-mono">Э_х</span>.
                  </td>
                  <td className="border border-slate-200 px-3 py-2">
                    Хрусталев Б.М., гл. VI, п. 6.3.2 (с. 483–487, ф. 6.23–6.36) и методические указания кафедры «Инженерная экология» БНТУ.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Раздел Вопрос — Ответ (FAQ) */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
          <HelpCircle className="w-5 h-5 text-sky-700" />
          <div>
            <h2 className="text-base font-bold text-slate-950">
              Раздел «Вопрос — Ответ» (FAQ по работе с приложением и защите курсовой работы)
            </h2>
            <p className="text-xs text-slate-500">
              Ответы на ключевые вопросы по методике расчета, формулам и автору проекта
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <FaqItem
            highlight
            question="Кто создатель и разработчик данного приложения?"
            answer="Создатель приложения: Синькевич Владислаф Андреевич (Синькевич Владислав Андреевич), ст. гр. 11004224, Белорусский национальный технический университет (БНТУ). Контакт для связи в Telegram: tg: @w_e_r_t_y_1 (https://t.me/w_e_r_t_y_1)."
          />

          <FaqItem
            question="Почему в Разделе 3 при расчете выброса золы M_тв зольность A^p подставляется в процентах, а не в долях?"
            answer="Согласно формуле (6.12) учебного пособия под ред. Б. М. Хрусталева (с. 474), коэффициент уноса золы f в таблицах 6.13 и 6.14 уже уменьшен в 100 раз (например, для топки с пневмомеханическими забрасывателями и неподвижной решеткой при доле уноса 26% табличное значение составляет f = 0,0026). Поэтому зольность A^p подставляется в процентах (для угля ДМ A^p = 10,8%), а степень очистки золоуловителя η_з — в долях единицы (0,78 или 0,98)."
          />

          <FaqItem
            question="Как определяется коэффициент K_NO2 по графику на рис. 6.2?"
            answer="Сначала рассчитывается тепловая мощность топки котла Q_p (кВт и МВт) по формуле Q_p = (Q_н · 10³ · B_т · 10³) / (3600 · τ). Затем по логарифмической шкале абсцисс на рис. 6.2 (Хрусталев Б.М., с. 480) для соответствующей кривой (1 — природный газ и мазут; 2 — антрацит и полуантрацит; 3 — бурый уголь и дрова; 4 — каменный уголь) находится удельный выброс K_NO2 (кг/ГДж). Например, для каменного угля ДМ (кривая 4) при Q_p = 6534 кВт = 6,53 МВт значение составляет K_NO2 = 0,24 кг/ГДж."
          />

          <FaqItem
            question="Какие вещества входят в группу суммации в Разделе 4.1 и как выполняется приведение?"
            answer="По Приложению 6.4 (Хрусталев Б.М., с. 534) диоксид азота (NO₂) и диоксид серы (SO₂) входят в группу суммации №7. Их концентрации и выбросы приводятся к наиболее токсичному веществу с наименьшей ПДК — диоксиду азота (ПДК_мр(NO₂) = 0,085 мг/м³, ПДК_мр(SO₂) = 0,5 мг/м³) по формуле: M_п = M_NO2 + M_SO2 · (ПДК_NO2 / ПДК_SO2). В методике БНТУ также встречается расширенный вариант с добавлением оксида углерода CO (ПДК_мр(CO) = 5,0 мг/м³) — в калькуляторе рассчитываются оба варианта одновременно."
          />

          <FaqItem
            question="Как выбирается доминирующее загрязняющее вещество в Разделе 4.2?"
            answer="Для каждого вещества и группы суммации рассчитываются три показателя: потребный расход воздуха для разбавления выбросов до ПДК L_п,i = (10³ · M_i) / ПДК_мр,i (м³/с), безразмерная величина R_i = (D / (H + D)) · (C_i / ПДК_мр,i) и комплексный параметр воздействия П_i = L_п,i · R_i (м³/с). Вещество (или группа суммации), у которого произведение П_i имеет максимальное значение, оказывает наибольшее воздействие на атмосферу и принимается в качестве доминирующего для расчета приземных концентраций в Разделе 5.3."
          />

          <FaqItem
            question="От чего зависит коэффициент оседания примеси F при расчете НДВ и рассеивания по ОНД-86?"
            answer="Согласно ОНД-86 и с. 500 учебного пособия Б. М. Хрусталева, для всех газообразных примесей (SO₂, CO, NO₂ и группы суммации газов) коэффициент скорости оседания равен F = 1,0. Для твердых частиц (летучей золы) коэффициент F зависит от среднего эксплуатационного КПД золоуловителя η_з: при η_з ≥ 90% (0,90) принимается F = 2,0; при 75% ≤ η_з < 90% (например, при η_з = 0,78) принимается F = 2,5; при η_з < 75% или без очистки принимается F = 3,0."
          />

          <FaqItem
            question="Как корректируется размер санитарно-защитной зоны (СЗЗ) по розе ветров в Разделе 5.2?"
            answer="По суммарному коэффициенту опасности предприятия КОП определяется категория опасности (I–IV) и нормативный радиус СЗЗ l_0 (1000, 500, 300 или 100 м). Далее для каждого из 8 румбов розы ветров рассчитывается величина l_p = l_0 · (P_p / P_0), где P_p — повторяемость ветров данного румба (%), а P_0 = 100% / 8 = 12,5% — средняя повторяемость одного румба. В направлениях, где P_p > 12,5%, СЗЗ расширяется до l_p, а где P_p ≤ 12,5%, в таблице приводятся как расчетное значение l_p, так и нормативное ограничение не менее l_0."
          />
        </div>
      </section>
    </div>
  );
};

interface FaqItemProps {
  question: string;
  answer: string;
  highlight?: boolean;
}

const FaqItem: React.FC<FaqItemProps> = ({ question, answer, highlight }) => (
  <div
    className={`p-4 rounded-lg border ${
      highlight
        ? 'bg-sky-50/70 border-sky-200'
        : 'bg-slate-50/60 border-slate-200'
    } space-y-1.5`}
  >
    <div className="flex items-start gap-2">
      <CheckCircle2
        className={`w-4 h-4 shrink-0 mt-0.5 ${
          highlight ? 'text-sky-700' : 'text-slate-600'
        }`}
      />
      <h3 className="text-xs font-bold text-slate-950">{question}</h3>
    </div>
    <p className="text-xs text-slate-700 leading-relaxed pl-6">{answer}</p>
  </div>
);
