import React, { useState } from 'react';
import { BookOpen, X, Check } from 'lucide-react';
import {
  ASH_COLLECTOR_DATABASE,
  CITY_CLIMATE_PRESETS,
  DEFAULT_POLLUTANT_NORMS,
  FUEL_DATABASE,
  FURNACE_DATABASE,
  AshCollectorRecord,
  CityClimatePreset,
  FuelRecord,
  FurnaceRecord,
} from '../data/referenceData';
import { fmtNum } from '../utils/calculations';

interface ReferenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedFuelId: string;
  selectedFurnaceId: string;
  selectedCollectorId: string;
  selectedCityId: string;
  onSelectFuel: (fuel: FuelRecord) => void;
  onSelectFurnace: (furnace: FurnaceRecord) => void;
  onSelectCollector: (collector: AshCollectorRecord) => void;
  onSelectCity: (city: CityClimatePreset) => void;
}

type RefTab = 'fuels' | 'furnaces' | 'collectors' | 'norms' | 'climate';

export const ReferenceModal: React.FC<ReferenceModalProps> = ({
  isOpen,
  onClose,
  selectedFuelId,
  selectedFurnaceId,
  selectedCollectorId,
  selectedCityId,
  onSelectFuel,
  onSelectFurnace,
  onSelectCollector,
  onSelectCity,
}) => {
  const [activeTab, setActiveTab] = useState<RefTab>('fuels');

  if (!isOpen) return null;

  const tabs: { id: RefTab; label: string }[] = [
    { id: 'fuels', label: 'Табл. 6.12 Топливо' },
    { id: 'furnaces', label: 'Табл. 6.13–6.14 Топки' },
    { id: 'collectors', label: 'Табл. 6.10 Золоуловители' },
    { id: 'norms', label: 'Прил. 6.3–6.4 ПДК и классы' },
    { id: 'climate', label: 'Климат (ОНД-86)' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ref-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-5xl max-h-[86vh] flex flex-col rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-sky-700" />
            <div>
              <h2 id="ref-modal-title" className="text-sm font-semibold text-slate-900">
                Справочные таблицы (Хрусталев Б.М., глава VI и ОНД-86)
              </h2>
              <p className="text-xs text-slate-500">
                Нажмите на любую строку справочника, чтобы подставить параметры в текущий расчет
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors"
            aria-label="Закрыть справочник"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1 px-5 pt-3 border-b border-slate-200 bg-white overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 text-xs font-medium border-b-2 whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'border-sky-700 text-sky-800'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-auto p-5">
          {activeTab === 'fuels' && (
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-left">
                  <th className="py-2 pr-3 font-medium">Бассейн / Вид топлива</th>
                  <th className="py-2 px-2 font-medium">Марка</th>
                  <th className="py-2 px-2 font-medium text-right">W^p, %</th>
                  <th className="py-2 px-2 font-medium text-right">A^p, %</th>
                  <th className="py-2 px-2 font-medium text-right">S^p, %</th>
                  <th className="py-2 px-2 font-medium text-right">Q_н, МДж/кг</th>
                  <th className="py-2 px-2 font-medium text-right">L_г^0, м³/кг</th>
                  <th className="py-2 pl-2 font-medium text-right">Выбор</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {FUEL_DATABASE.map((fuel) => {
                  const active = fuel.id === selectedFuelId;
                  return (
                    <tr
                      key={fuel.id}
                      onClick={() => {
                        onSelectFuel(fuel);
                        onClose();
                      }}
                      className={`cursor-pointer transition-colors ${
                        active ? 'bg-sky-50/80' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2.5 pr-3 text-slate-900 font-medium">{fuel.basin}</td>
                      <td className="py-2.5 px-2 font-mono text-slate-800">{fuel.mark}</td>
                      <td className="py-2.5 px-2 font-mono tabular-nums text-right text-slate-700">
                        {fmtNum(fuel.Wp, 1)}
                      </td>
                      <td className="py-2.5 px-2 font-mono tabular-nums text-right text-slate-700">
                        {fmtNum(fuel.Ap, 1)}
                      </td>
                      <td className="py-2.5 px-2 font-mono tabular-nums text-right text-slate-700">
                        {fmtNum(fuel.Sp, 2)}
                      </td>
                      <td className="py-2.5 px-2 font-mono tabular-nums text-right text-slate-900 font-medium">
                        {fmtNum(fuel.Qn, 2)}
                      </td>
                      <td className="py-2.5 px-2 font-mono tabular-nums text-right text-slate-700">
                        {fmtNum(fuel.L0g, 2)}
                      </td>
                      <td className="py-2.5 pl-2 text-right">
                        {active ? (
                          <span className="inline-flex items-center gap-1 text-sky-700 font-medium">
                            <Check className="w-3.5 h-3.5" /> Выбрано
                          </span>
                        ) : (
                          <span className="text-sky-700 hover:underline">Применить</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {activeTab === 'furnaces' && (
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-left">
                  <th className="py-2 pr-3 font-medium">Тип топочного устройства</th>
                  <th className="py-2 px-2 font-medium text-right">f</th>
                  <th className="py-2 px-2 font-medium text-right">K_CO</th>
                  <th className="py-2 px-2 font-medium text-right">α</th>
                  <th className="py-2 px-2 font-medium text-right">q_3, %</th>
                  <th className="py-2 px-2 font-medium text-right">q_4, %</th>
                  <th className="py-2 px-2 font-medium text-right">R</th>
                  <th className="py-2 pl-2 font-medium text-right">Выбор</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {FURNACE_DATABASE.map((furnace) => {
                  const active = furnace.id === selectedFurnaceId;
                  return (
                    <tr
                      key={furnace.id}
                      onClick={() => {
                        onSelectFurnace(furnace);
                        onClose();
                      }}
                      className={`cursor-pointer transition-colors ${
                        active ? 'bg-sky-50/80' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2.5 pr-3">
                        <div className="text-slate-900 font-medium">{furnace.name}</div>
                        <div className="text-[11px] text-slate-500">{furnace.description}</div>
                      </td>
                      <td className="py-2.5 px-2 font-mono tabular-nums text-right">
                        {fmtNum(furnace.f, 4)}
                      </td>
                      <td className="py-2.5 px-2 font-mono tabular-nums text-right">
                        {fmtNum(furnace.Kco, 2)}
                      </td>
                      <td className="py-2.5 px-2 font-mono tabular-nums text-right">
                        {fmtNum(furnace.alpha, 2)}
                      </td>
                      <td className="py-2.5 px-2 font-mono tabular-nums text-right">
                        {fmtNum(furnace.q3, 2)}
                      </td>
                      <td className="py-2.5 px-2 font-mono tabular-nums text-right">
                        {fmtNum(furnace.q4, 1)}
                      </td>
                      <td className="py-2.5 px-2 font-mono tabular-nums text-right">
                        {fmtNum(furnace.R, 2)}
                      </td>
                      <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                        {active ? (
                          <span className="inline-flex items-center gap-1 text-sky-700 font-medium">
                            <Check className="w-3.5 h-3.5" /> Выбрано
                          </span>
                        ) : (
                          <span className="text-sky-700 hover:underline">Применить</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {activeTab === 'collectors' && (
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-left">
                  <th className="py-2 pr-3 font-medium">Тип золоуловителя (Табл. 6.10)</th>
                  <th className="py-2 px-2 font-medium text-right">Диапазон η_з</th>
                  <th className="py-2 px-2 font-medium text-right">Принятое η_з</th>
                  <th className="py-2 px-2 font-medium text-right">η''_SO2</th>
                  <th className="py-2 px-2 font-medium text-right">Сопротивление P, Па</th>
                  <th className="py-2 pl-2 font-medium text-right">Выбор</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ASH_COLLECTOR_DATABASE.map((col) => {
                  const active = col.id === selectedCollectorId;
                  return (
                    <tr
                      key={col.id}
                      onClick={() => {
                        onSelectCollector(col);
                        onClose();
                      }}
                      className={`cursor-pointer transition-colors ${
                        active ? 'bg-sky-50/80' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2.5 pr-3 text-slate-900 font-medium">{col.name}</td>
                      <td className="py-2.5 px-2 font-mono tabular-nums text-right text-slate-600">
                        {col.rangeText}
                      </td>
                      <td className="py-2.5 px-2 font-mono tabular-nums text-right font-medium text-slate-900">
                        {fmtNum(col.defaultEtaZ, 2)}
                      </td>
                      <td className="py-2.5 px-2 font-mono tabular-nums text-right text-slate-700">
                        {fmtNum(col.etaSO2Secondary, 2)}
                      </td>
                      <td className="py-2.5 px-2 font-mono tabular-nums text-right text-slate-700">
                        {col.pressureDropPa}
                      </td>
                      <td className="py-2.5 pl-2 text-right">
                        {active ? (
                          <span className="inline-flex items-center gap-1 text-sky-700 font-medium">
                            <Check className="w-3.5 h-3.5" /> Выбрано
                          </span>
                        ) : (
                          <span className="text-sky-700 hover:underline">Применить</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {activeTab === 'norms' && (
            <div className="space-y-4">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-left">
                    <th className="py-2 pr-3 font-medium">Загрязняющее вещество</th>
                    <th className="py-2 px-2 font-medium text-right">ПДК_мр, мг/м³</th>
                    <th className="py-2 px-2 font-medium text-right">ПДК_сс, мг/м³</th>
                    <th className="py-2 px-2 font-medium text-center">Класс опасности</th>
                    <th className="py-2 px-2 font-medium text-right">Показатель α_i (КОП)</th>
                    <th className="py-2 px-2 font-medium text-right">Агрессивность A_i</th>
                    <th className="py-2 pl-2 font-medium text-right">Налог n_i, у.е./т</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {Object.values(DEFAULT_POLLUTANT_NORMS).map((norm) => (
                    <tr key={norm.id}>
                      <td className="py-2.5 pr-3 text-slate-900 font-medium">{norm.name}</td>
                      <td className="py-2.5 px-2 font-mono tabular-nums text-right">
                        {fmtNum(norm.pdkMr, 3)}
                      </td>
                      <td className="py-2.5 px-2 font-mono tabular-nums text-right">
                        {fmtNum(norm.pdkSs, 3)}
                      </td>
                      <td className="py-2.5 px-2 font-mono text-center">{norm.hazardClass}</td>
                      <td className="py-2.5 px-2 font-mono tabular-nums text-right">
                        {fmtNum(norm.alphaKop, 1)}
                      </td>
                      <td className="py-2.5 px-2 font-mono tabular-nums text-right">
                        {fmtNum(norm.aggressivenessAi, 1)}
                      </td>
                      <td className="py-2.5 pl-2 font-mono tabular-nums text-right">
                        {fmtNum(norm.taxRateNi, 2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1.5">
                <div className="font-semibold text-slate-900">
                  Приложение 6.4 — Группы суммации вредного действия и показатели КОП
                </div>
                <p>
                  • Группа суммации №7: <strong>Диоксид азота (NO₂) + Диоксид серы (SO₂)</strong> (приведение выполняется к наиболее токсичному компоненту NO₂ с ПДК_мр = 0,085 мг/м³).
                </p>
                <p>
                  • Показатель α_i для расчета КОП: 1 класс — 1,7; 2 класс — 1,3; 3 класс — 1,0; 4 класс — 0,9.
                </p>
                <p>
                  • Категории опасности предприятия: I (КОП &gt; 10⁶, СЗЗ = 1000 м), II (10⁴ &lt; КОП ≤ 10⁶, СЗЗ = 500 м), III (10³ ≤ КОП ≤ 10⁴, СЗЗ = 300 м), IV (КОП &lt; 10³, СЗЗ = 100 м).
                </p>
              </div>
            </div>
          )}

          {activeTab === 'climate' && (
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-left">
                  <th className="py-2 pr-3 font-medium">Город</th>
                  <th className="py-2 px-2 font-medium">Регион</th>
                  <th className="py-2 px-2 font-medium text-right">Коэфф. A</th>
                  <th className="py-2 px-2 font-medium text-right">t_в, °C</th>
                  <th className="py-2 px-2 font-medium text-right">η_р</th>
                  <th className="py-2 px-2 font-medium text-center">Роза ветров (С/СВ/В/ЮВ/Ю/ЮЗ/З/СЗ)</th>
                  <th className="py-2 pl-2 font-medium text-right">Выбор</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {CITY_CLIMATE_PRESETS.map((city) => {
                  const active = city.id === selectedCityId;
                  const wr = city.windRose;
                  return (
                    <tr
                      key={city.id}
                      onClick={() => {
                        onSelectCity(city);
                        onClose();
                      }}
                      className={`cursor-pointer transition-colors ${
                        active ? 'bg-sky-50/80' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2.5 pr-3 text-slate-900 font-medium">{city.city}</td>
                      <td className="py-2.5 px-2 text-slate-600">{city.region}</td>
                      <td className="py-2.5 px-2 font-mono tabular-nums text-right">{city.A}</td>
                      <td className="py-2.5 px-2 font-mono tabular-nums text-right">
                        {fmtNum(city.tAir, 1)}
                      </td>
                      <td className="py-2.5 px-2 font-mono tabular-nums text-right">
                        {fmtNum(city.etaRelief, 1)}
                      </td>
                      <td className="py-2.5 px-2 font-mono tabular-nums text-center text-[11px] text-slate-600">
                        {wr.N}/{wr.NE}/{wr.E}/{wr.SE}/{wr.S}/{wr.SW}/{wr.W}/{wr.NW}
                      </td>
                      <td className="py-2.5 pl-2 text-right">
                        {active ? (
                          <span className="inline-flex items-center gap-1 text-sky-700 font-medium">
                            <Check className="w-3.5 h-3.5" /> Выбрано
                          </span>
                        ) : (
                          <span className="text-sky-700 hover:underline">Применить</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
