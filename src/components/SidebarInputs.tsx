import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  RotateCcw,
  Flame,
  Wind,
  Factory,
  Coins,
  UserCheck,
  BookOpen,
} from 'lucide-react';
import {
  ASH_COLLECTOR_DATABASE,
  CITY_CLIMATE_PRESETS,
  COMPASS_DIRECTIONS,
  FUEL_DATABASE,
  FURNACE_DATABASE,
  WindRose8,
} from '../data/referenceData';
import { CourseworkCalculationResult, CourseworkInput, fmtNum } from '../utils/calculations';

interface SidebarInputsProps {
  input: CourseworkInput;
  result: CourseworkCalculationResult;
  onChange: (updater: (prev: CourseworkInput) => CourseworkInput) => void;
  onLoadKhabarovskDefault: () => void;
  onLoadKaliningradSample: () => void;
  onOpenReference: () => void;
}

type SectionKey = 'fuel' | 'source' | 'climate' | 'econ' | 'title';

export const SidebarInputs: React.FC<SidebarInputsProps> = ({
  input,
  result,
  onChange,
  onLoadKhabarovskDefault,
  onLoadKaliningradSample,
  onOpenReference,
}) => {
  const [openSections, setOpenSections] = useState<Record<SectionKey, boolean>>({
    fuel: true,
    source: true,
    climate: true,
    econ: false,
    title: false,
  });

  const COUNTRIES: Array<'Россия' | 'Беларусь' | 'Украина' | 'Молдова'> = [
    'Россия',
    'Беларусь',
    'Украина',
    'Молдова',
  ];

  const toggleSection = (key: SectionKey) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const setNum = (field: keyof CourseworkInput, raw: string) => {
    const parsed = parseFloat(raw.replace(',', '.'));
    if (!Number.isNaN(parsed)) {
      onChange((prev) => ({ ...prev, [field]: parsed }));
    }
  };

  const setStr = (field: keyof CourseworkInput, value: string) => {
    onChange((prev) => ({ ...prev, [field]: value }));
  };

  const handleCitySelect = (cityId: string) => {
    const city = CITY_CLIMATE_PRESETS.find((c) => c.id === cityId);
    if (!city) return;
    onChange((prev) => ({
      ...prev,
      cityPresetId: city.id,
      cityName: city.city,
      A: city.A,
      tAir: city.tAir,
      etaRelief: city.etaRelief,
      windRose: { ...city.windRose },
    }));
  };

  const handleFuelSelect = (fuelId: string) => {
    const fuel = FUEL_DATABASE.find((f) => f.id === fuelId);
    if (!fuel) return;
    onChange((prev) => ({
      ...prev,
      fuelPresetId: fuel.id,
      fuelName: fuel.name,
      fuelBasin: fuel.basin,
      fuelMark: fuel.mark,
      no2CurveGroup: fuel.no2CurveGroup,
      Wp: fuel.Wp,
      Ap: fuel.Ap,
      Sp: fuel.Sp,
      Qn: fuel.Qn,
      L0g: fuel.L0g,
      etaSO2Primary: fuel.etaSO2Primary,
    }));
  };

  const handleFurnaceSelect = (furnaceId: string) => {
    const furnace = FURNACE_DATABASE.find((f) => f.id === furnaceId);
    if (!furnace) return;
    onChange((prev) => ({
      ...prev,
      furnacePresetId: furnace.id,
      furnaceName: furnace.name,
      fAsh: furnace.f,
      Kco: furnace.Kco,
      alphaAir: furnace.alpha,
      q3: furnace.q3,
      q4: furnace.q4,
      Rco: furnace.R,
    }));
  };

  const handleCollectorSelect = (collectorId: string) => {
    const col = ASH_COLLECTOR_DATABASE.find((c) => c.id === collectorId);
    if (!col) return;
    onChange((prev) => ({
      ...prev,
      ashCollectorPresetId: col.id,
      ashCollectorName: col.name,
      etaZ: col.defaultEtaZ,
      etaSO2Secondary: col.etaSO2Secondary,
      pressureDropPa: col.pressureDropPa,
    }));
  };

  const handleWindChange = (dirKey: keyof WindRose8, raw: string) => {
    const val = parseFloat(raw.replace(',', '.'));
    if (Number.isNaN(val)) return;
    onChange((prev) => ({
      ...prev,
      windRose: {
        ...prev.windRose,
        [dirKey]: Math.max(0, Math.min(100, val)),
      },
    }));
  };

  const windSum = Object.values(input.windRose).reduce((a, b) => a + b, 0);

  return (
    <aside className="w-full lg:w-[340px] xl:w-[360px] shrink-0 bg-white border-r border-slate-200 flex flex-col lg:h-[calc(100vh-56px)] lg:sticky lg:top-14">
      {/* Панель пресетов */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-800">
            Исходные данные и пресеты
          </span>
          <button
            type="button"
            onClick={onOpenReference}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-700 hover:text-sky-800 hover:underline"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Справочники ({CITY_CLIMATE_PRESETS.length} городов)
          </button>
        </div>
        <button
          type="button"
          onClick={onLoadKhabarovskDefault}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors shadow-xs"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Вариант по умолчанию (г. Хабаровск, уголь ДМ)
        </button>
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onLoadKaliningradSample}
            className="flex-1 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-md transition-colors truncate"
          >
            Пример БНТУ (Калининград, ПАРШ)
          </button>
          <div className="flex items-center border border-slate-200 rounded-md overflow-hidden bg-white">
            <button
              type="button"
              onClick={() => onChange((p) => ({ ...p, etaZ: 0.78 }))}
              className={`px-2 py-1.5 text-[11px] font-mono tabular-nums transition-colors ${
                Math.abs(input.etaZ - 0.78) < 0.005
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
              title="Установить степень очистки η_з = 0,78"
            >
              η=0,78
            </button>
            <button
              type="button"
              onClick={() => onChange((p) => ({ ...p, etaZ: 0.98 }))}
              className={`px-2 py-1.5 text-[11px] font-mono tabular-nums transition-colors border-l border-slate-200 ${
                Math.abs(input.etaZ - 0.98) < 0.005
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
              title="Установить степень очистки η_з = 0,98"
            >
              η=0,98
            </button>
          </div>
        </div>
      </div>

      {/* Скроллируемая область форм */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-200">
        {/* Секция 1: Топливо, топка и расход */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('fuel')}
            className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-slate-50 transition-colors"
          >
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-800">
              <Flame className="w-4 h-4 text-amber-600" />
              Топливо, топка и расход (Табл. 6.12–6.14)
            </span>
            {openSections.fuel ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {openSections.fuel && (
            <div className="px-4 pb-4 space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Марка топлива (Таблица 6.12)
                </label>
                <select
                  value={input.fuelPresetId}
                  onChange={(e) => handleFuelSelect(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:border-sky-600"
                >
                  {FUEL_DATABASE.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.mark} — {f.basin} (Q={f.Qn})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <NumField
                  label="Расход B_т, т/год"
                  value={input.BtYearTons}
                  step={10}
                  onChange={(v) => setNum('BtYearTons', v)}
                />
                <NumField
                  label="Время работы τ, ч/год"
                  value={input.tauHours}
                  step={50}
                  onChange={(v) => setNum('tauHours', v)}
                />
              </div>

              <div className="px-2.5 py-2 rounded-md bg-slate-50 border border-slate-200/80 flex items-center justify-between text-[11px]">
                <span className="text-slate-500">Секундный расход B_с:</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900">
                  {fmtNum(result.section3.BsGs, 2)} г/с · {fmtNum(result.section3.BhKgh, 1)} кг/ч
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <NumField
                  label="W^p, %"
                  value={input.Wp}
                  step={0.1}
                  onChange={(v) => setNum('Wp', v)}
                />
                <NumField
                  label="A^p, %"
                  value={input.Ap}
                  step={0.1}
                  onChange={(v) => setNum('Ap', v)}
                />
                <NumField
                  label="S^p, %"
                  value={input.Sp}
                  step={0.05}
                  onChange={(v) => setNum('Sp', v)}
                />
                <NumField
                  label="Q_н, МДж/кг"
                  value={input.Qn}
                  step={0.05}
                  onChange={(v) => setNum('Qn', v)}
                />
                <NumField
                  label="L_г^0, м³/кг"
                  value={input.L0g}
                  step={0.05}
                  onChange={(v) => setNum('L0g', v)}
                />
                <NumField
                  label="η'_SO2"
                  value={input.etaSO2Primary}
                  step={0.01}
                  onChange={(v) => setNum('etaSO2Primary', v)}
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Тип топки (Таблицы 6.13–6.14)
                </label>
                <select
                  value={input.furnacePresetId}
                  onChange={(e) => handleFurnaceSelect(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:border-sky-600"
                >
                  {FURNACE_DATABASE.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <NumField
                  label="f (унос)"
                  value={input.fAsh}
                  step={0.0001}
                  onChange={(v) => setNum('fAsh', v)}
                />
                <NumField
                  label="α (возд.)"
                  value={input.alphaAir}
                  step={0.05}
                  onChange={(v) => setNum('alphaAir', v)}
                />
                <NumField
                  label="R (для CO)"
                  value={input.Rco}
                  step={0.05}
                  onChange={(v) => setNum('Rco', v)}
                />
                <NumField
                  label="q_3, %"
                  value={input.q3}
                  step={0.05}
                  onChange={(v) => setNum('q3', v)}
                />
                <NumField
                  label="q_4, %"
                  value={input.q4}
                  step={0.1}
                  onChange={(v) => setNum('q4', v)}
                />
                <NumField
                  label="K_CO"
                  value={input.Kco}
                  step={0.05}
                  onChange={(v) => setNum('Kco', v)}
                />
              </div>
            </div>
          )}
        </div>

        {/* Секция 2: Источник выброса, золоуловитель, точка (X, Y) */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('source')}
            className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-slate-50 transition-colors"
          >
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-800">
              <Factory className="w-4 h-4 text-sky-700" />
              Труба, золоуловитель и точка (X, Y)
            </span>
            {openSections.source ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {openSections.source && (
            <div className="px-4 pb-4 space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Золоуловитель (Таблица 6.10)
                </label>
                <select
                  value={input.ashCollectorPresetId}
                  onChange={(e) => handleCollectorSelect(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:border-sky-600"
                >
                  {ASH_COLLECTOR_DATABASE.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <NumField
                  label="КПД очистки η_з (0..1)"
                  value={input.etaZ}
                  step={0.01}
                  min={0}
                  max={0.999}
                  onChange={(v) => setNum('etaZ', v)}
                />
                <NumField
                  label="η''_SO2 (в аппарате)"
                  value={input.etaSO2Secondary}
                  step={0.01}
                  min={0}
                  max={0.99}
                  onChange={(v) => setNum('etaSO2Secondary', v)}
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <NumField
                  label="Высота H, м"
                  value={input.H}
                  step={1}
                  onChange={(v) => setNum('H', v)}
                />
                <NumField
                  label="Скорость w_0, м/с"
                  value={input.w0}
                  step={0.1}
                  onChange={(v) => setNum('w0', v)}
                />
                <NumField
                  label="Газы t_д, °C"
                  value={input.tGas}
                  step={5}
                  onChange={(v) => setNum('tGas', v)}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <NumField
                  label="Точка X, м"
                  value={input.pointX}
                  step={10}
                  onChange={(v) => setNum('pointX', v)}
                />
                <NumField
                  label="Точка Y, м"
                  value={input.pointY}
                  step={10}
                  onChange={(v) => setNum('pointY', v)}
                />
              </div>

              <div className="pt-1 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-[11px] text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={input.useManualKno2}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, useManualKno2: e.target.checked }))
                      }
                      className="rounded border-slate-300 text-sky-700 focus:ring-sky-600"
                    />
                    Задать K_NO2 вручную (рис. 6.2)
                  </label>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                    авто: {fmtNum(result.section3.interpolatedKno2, 3)}
                  </span>
                </div>
                {input.useManualKno2 && (
                  <NumField
                    label="K_NO2, кг/ГДж"
                    value={input.manualKno2}
                    step={0.01}
                    onChange={(v) => setNum('manualKno2', v)}
                  />
                )}
                <label className="flex items-center gap-2 text-[11px] text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.includeCoInSummation}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, includeCoInSummation: e.target.checked }))
                    }
                    className="rounded border-slate-300 text-sky-700 focus:ring-sky-600"
                  />
                  Включить CO в группу суммации (NO₂+SO₂+CO)
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Секция 3: Климат и роза ветров (ОНД-86) */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('climate')}
            className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-slate-50 transition-colors"
          >
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-800">
              <Wind className="w-4 h-4 text-teal-600" />
              Климат и роза ветров (ОНД-86)
            </span>
            {openSections.climate ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {openSections.climate && (
            <div className="px-4 pb-4 space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Город из базы (Россия, Беларусь, Украина, Молдова)
                </label>
                <select
                  value={input.cityPresetId}
                  onChange={(e) => handleCitySelect(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:border-sky-600"
                >
                  {COUNTRIES.map((country) => (
                    <optgroup key={country} label={country}>
                      {CITY_CLIMATE_PRESETS.filter((c) => c.country === country).map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.city} ({c.country}) — A={c.A}, t_в={c.tAir}°C
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <TextField
                label="Название города в отчете (можно изменить вручную)"
                value={input.cityName}
                onChange={(v) => setStr('cityName', v)}
              />

              <div className="grid grid-cols-2 gap-2">
                <NumField
                  label="Стратификация A"
                  value={input.A}
                  step={10}
                  onChange={(v) => setNum('A', v)}
                />
                <NumField
                  label="Темп. воздуха t_в, °C"
                  value={input.tAir}
                  step={0.1}
                  onChange={(v) => setNum('tAir', v)}
                />
                <NumField
                  label="Рельеф η_р"
                  value={input.etaRelief}
                  step={0.05}
                  onChange={(v) => setNum('etaRelief', v)}
                />
                <NumField
                  label="Фон C_ф / ПДК_мр"
                  value={input.backgroundRatio}
                  step={0.05}
                  onChange={(v) => setNum('backgroundRatio', v)}
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-medium text-slate-600">Роза ветров P_p по 8 румбам, %</span>
                  <span
                    className={`font-mono tabular-nums ${
                      Math.abs(windSum - 100) <= 0.5 ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    ∑ = {fmtNum(windSum, 1)}%
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {COMPASS_DIRECTIONS.map((d) => (
                    <div key={d.key}>
                      <label className="block text-[10px] text-slate-500 text-center mb-0.5">
                        {d.label}
                      </label>
                      <input
                        type="number"
                        value={input.windRose[d.key]}
                        step={1}
                        onChange={(e) => handleWindChange(d.key, e.target.value)}
                        className="w-full px-1.5 py-1 text-xs font-mono tabular-nums text-center bg-white border border-slate-300 rounded focus:outline-none focus:border-sky-600"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Секция 4: Экономические параметры и ПДК (Разделы 4–7) */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('econ')}
            className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-slate-50 transition-colors"
          >
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-800">
              <Coins className="w-4 h-4 text-emerald-700" />
              ПДК, налоги и экономика (Прил. 6.3, Разд. 6–7)
            </span>
            {openSections.econ ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {openSections.econ && (
            <div className="px-4 pb-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <NumField
                  label="Константа γ"
                  value={input.econGamma}
                  step={0.1}
                  onChange={(v) => setNum('econGamma', v)}
                />
                <NumField
                  label="Коэфф. территории δ"
                  value={input.econDelta}
                  step={0.05}
                  onChange={(v) => setNum('econDelta', v)}
                />
                <NumField
                  label="Поправка f_зола"
                  value={input.econFAsh}
                  step={0.5}
                  onChange={(v) => setNum('econFAsh', v)}
                />
                <NumField
                  label="Поправка f_газы"
                  value={input.econFGas}
                  step={0.1}
                  onChange={(v) => setNum('econFGas', v)}
                />
                <NumField
                  label="Кап. затраты З_кап"
                  value={input.capitalCostCap}
                  step={100}
                  onChange={(v) => setNum('capitalCostCap', v)}
                />
                <NumField
                  label="Тариф C_эл, у.е./кВт·ч"
                  value={input.electricityCost}
                  step={0.01}
                  onChange={(v) => setNum('electricityCost', v)}
                />
                <NumField
                  label="Сопротивление P, Па"
                  value={input.pressureDropPa}
                  step={25}
                  onChange={(v) => setNum('pressureDropPa', v)}
                />
                <NumField
                  label="Запас мощности k"
                  value={input.fanReserveK}
                  step={0.05}
                  onChange={(v) => setNum('fanReserveK', v)}
                />
                <NumField
                  label="Норма аморт. a_ам"
                  value={input.amortizationRate}
                  step={0.001}
                  onChange={(v) => setNum('amortizationRate', v)}
                />
                <NumField
                  label="Норма ремонта a_рем"
                  value={input.repairRate}
                  step={0.001}
                  onChange={(v) => setNum('repairRate', v)}
                />
                <NumField
                  label="Кратность штрафа"
                  value={input.fineMultiplier}
                  step={1}
                  onChange={(v) => setNum('fineMultiplier', v)}
                />
                <NumField
                  label="Норматив k_н"
                  value={input.normEfficiencyKn}
                  step={0.01}
                  onChange={(v) => setNum('normEfficiencyKn', v)}
                />
              </div>

              {/* Редактируемая таблица ПДК, классов опасности, агрессивности и налогов по всем 4 веществам */}
              <div className="pt-2 border-t border-slate-200 space-y-2">
                <div className="text-[11px] font-semibold text-slate-800">
                  Нормативы веществ (Прил. 6.3–6.4: ПДК, класс, α_i, A_i, n_i)
                </div>
                {(['ash', 'so2', 'co', 'no2'] as const).map((pKey) => {
                  const norm = input.pollutantNorms[pKey];
                  const updateNorm = (field: keyof typeof norm, raw: string) => {
                    const parsed = parseFloat(raw.replace(',', '.'));
                    if (Number.isNaN(parsed) || parsed < 0) return;
                    onChange((prev) => ({
                      ...prev,
                      pollutantNorms: {
                        ...prev.pollutantNorms,
                        [pKey]: {
                          ...prev.pollutantNorms[pKey],
                          [field]: parsed,
                        },
                      },
                    }));
                  };
                  return (
                    <div
                      key={pKey}
                      className="p-2 rounded-md bg-slate-50 border border-slate-200 space-y-1.5"
                    >
                      <div className="text-[11px] font-semibold text-slate-900">
                        {norm.shortName} ({norm.name})
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        <NumField
                          label="ПДК_мр"
                          value={norm.pdkMr}
                          step={0.01}
                          onChange={(v) => updateNorm('pdkMr', v)}
                        />
                        <NumField
                          label="ПДК_сс"
                          value={norm.pdkSs}
                          step={0.01}
                          onChange={(v) => updateNorm('pdkSs', v)}
                        />
                        <NumField
                          label="α_i (КОП)"
                          value={norm.alphaKop}
                          step={0.1}
                          onChange={(v) => updateNorm('alphaKop', v)}
                        />
                        <NumField
                          label="Агресс. A_i"
                          value={norm.aggressivenessAi}
                          step={0.5}
                          onChange={(v) => updateNorm('aggressivenessAi', v)}
                        />
                        <NumField
                          label="Налог n_i"
                          value={norm.taxRateNi}
                          step={0.1}
                          onChange={(v) => updateNorm('taxRateNi', v)}
                        />
                        <NumField
                          label="Класс оп."
                          value={norm.hazardClass}
                          step={1}
                          min={1}
                          max={4}
                          onChange={(v) => updateNorm('hazardClass', v)}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Секция 5: Данные титульного листа */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('title')}
            className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-slate-50 transition-colors"
          >
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-800">
              <UserCheck className="w-4 h-4 text-slate-600" />
              Титульный лист (ГОСТ 7.32-2017)
            </span>
            {openSections.title ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {openSections.title && (
            <div className="px-4 pb-4 space-y-2.5 text-xs">
              <TextField
                label="ФИО студента"
                value={input.studentName}
                onChange={(v) => setStr('studentName', v)}
              />
              <div className="grid grid-cols-2 gap-2">
                <TextField
                  label="Группа"
                  value={input.studentGroup}
                  onChange={(v) => setStr('studentGroup', v)}
                />
                <TextField
                  label="Город и год"
                  value={input.cityAndYear}
                  onChange={(v) => setStr('cityAndYear', v)}
                />
              </div>
              <TextField
                label="Руководитель (преподаватель)"
                value={input.teacherName}
                onChange={(v) => setStr('teacherName', v)}
              />
              <TextField
                label="Обозначение документа (штамп)"
                value={input.variantCode}
                onChange={(v) => setStr('variantCode', v)}
              />
              <TextField
                label="ВУЗ"
                value={input.universityName}
                onChange={(v) => setStr('universityName', v)}
              />
              <TextField
                label="Факультет"
                value={input.facultyName}
                onChange={(v) => setStr('facultyName', v)}
              />
              <TextField
                label="Кафедра"
                value={input.departmentName}
                onChange={(v) => setStr('departmentName', v)}
              />
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

interface NumFieldProps {
  label: string;
  value: number;
  step?: number;
  min?: number;
  max?: number;
  onChange: (raw: string) => void;
}

const NumField: React.FC<NumFieldProps> = ({ label, value, step = 0.1, min, max, onChange }) => (
  <div>
    <label className="block text-[11px] font-medium text-slate-600 mb-0.5 truncate" title={label}>
      {label}
    </label>
    <input
      type="number"
      value={value}
      step={step}
      min={min}
      max={max}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-2 py-1.5 text-xs font-mono tabular-nums bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600"
    />
  </div>
);

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
}

const TextField: React.FC<TextFieldProps> = ({ label, value, onChange }) => (
  <div>
    <label className="block text-[11px] font-medium text-slate-600 mb-0.5">{label}</label>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600"
    />
  </div>
);
