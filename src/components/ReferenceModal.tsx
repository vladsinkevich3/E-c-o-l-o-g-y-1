import React, { useState } from 'react';
import { BookOpen, X, Check, RotateCcw, Plus } from 'lucide-react';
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
  const [countryFilter, setCountryFilter] = useState<'ALL' | 'Россия' | 'Беларусь' | 'Украина' | 'Молдова'>('ALL');
  const [citySearch, setCitySearch] = useState('');
  const [editMode, setEditMode] = useState(true);

  const [fuelsDb, setFuelsDb] = useState<FuelRecord[]>(() =>
    JSON.parse(JSON.stringify(FUEL_DATABASE))
  );
  const [furnacesDb, setFurnacesDb] = useState<FurnaceRecord[]>(() =>
    JSON.parse(JSON.stringify(FURNACE_DATABASE))
  );
  const [collectorsDb, setCollectorsDb] = useState<AshCollectorRecord[]>(() =>
    JSON.parse(JSON.stringify(ASH_COLLECTOR_DATABASE))
  );
  const [citiesDb, setCitiesDb] = useState<CityClimatePreset[]>(() =>
    JSON.parse(JSON.stringify(CITY_CLIMATE_PRESETS))
  );

  if (!isOpen) return null;

  const tabs: { id: RefTab; label: string }[] = [
    { id: 'fuels', label: `Табл. 6.12 Топливо (${fuelsDb.length})` },
    { id: 'furnaces', label: `Табл. 6.13–6.14 Топки (${furnacesDb.length})` },
    { id: 'collectors', label: `Табл. 6.10 Золоуловители (${collectorsDb.length})` },
    { id: 'norms', label: 'Прил. 6.3–6.4 ПДК и классы' },
    { id: 'climate', label: `Климат и города (${citiesDb.length})` },
  ];

  const filteredCities = citiesDb.filter((c) => {
    const matchesCountry = countryFilter === 'ALL' || c.country === countryFilter;
    const q = citySearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      c.city.toLowerCase().includes(q) ||
      c.region.toLowerCase().includes(q) ||
      c.country.toLowerCase().includes(q);
    return matchesCountry && matchesSearch;
  });

  const handleResetAllDbs = () => {
    setFuelsDb(JSON.parse(JSON.stringify(FUEL_DATABASE)));
    setFurnacesDb(JSON.parse(JSON.stringify(FURNACE_DATABASE)));
    setCollectorsDb(JSON.parse(JSON.stringify(ASH_COLLECTOR_DATABASE)));
    setCitiesDb(JSON.parse(JSON.stringify(CITY_CLIMATE_PRESETS)));
  };

  const updateFuelField = <K extends keyof FuelRecord>(id: string, key: K, val: FuelRecord[K]) => {
    setFuelsDb((prev) => prev.map((f) => (f.id === id ? { ...f, [key]: val } : f)));
  };

  const updateFurnaceField = <K extends keyof FurnaceRecord>(id: string, key: K, val: FurnaceRecord[K]) => {
    setFurnacesDb((prev) => prev.map((f) => (f.id === id ? { ...f, [key]: val } : f)));
  };

  const updateCollectorField = <K extends keyof AshCollectorRecord>(
    id: string,
    key: K,
    val: AshCollectorRecord[K]
  ) => {
    setCollectorsDb((prev) => prev.map((c) => (c.id === id ? { ...c, [key]: val } : c)));
  };

  const updateCityField = <K extends keyof CityClimatePreset>(
    id: string,
    key: K,
    val: CityClimatePreset[K]
  ) => {
    setCitiesDb((prev) => prev.map((c) => (c.id === id ? { ...c, [key]: val } : c)));
  };

  const addCustomFuel = () => {
    const newFuel: FuelRecord = {
      id: `custom_fuel_${Date.now()}`,
      basin: 'Пользовательский бассейн',
      name: 'Новый вид топлива',
      mark: 'Уголь-П',
      category: 'hard_coal',
      no2CurveGroup: 4,
      Wp: 10.0,
      Ap: 18.0,
      Sp: 1.2,
      Qn: 22.5,
      L0g: 7.5,
      etaSO2Primary: 0.1,
    };
    setFuelsDb((prev) => [newFuel, ...prev]);
  };

  const addCustomCity = () => {
    const newCity: CityClimatePreset = {
      id: `custom_city_${Date.now()}`,
      city: 'Новый город',
      country: 'Россия',
      region: 'Пользовательский регион',
      A: 160,
      tAir: 20.0,
      etaRelief: 1.0,
      windRose: { N: 12, NE: 13, E: 12, SE: 13, S: 12, SW: 13, W: 12, NW: 13 },
    };
    setCitiesDb((prev) => [newCity, ...prev]);
  };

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
      <div className="w-full max-w-6xl max-h-[88vh] flex flex-col rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-sky-700" />
            <div>
              <h2 id="ref-modal-title" className="text-sm font-semibold text-slate-900">
                Редактируемые базы данных и справочные таблицы (Хрусталев Б.М., глава VI и ОНД-86)
              </h2>
              <p className="text-xs text-slate-500">
                Любое число и название в таблицах можно изменить прямо в ячейке и нажать «Применить» для подстановки в расчет
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditMode((v) => !v)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                editMode
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {editMode ? 'Режим редактирования БД: ВКЛ' : 'Режим редактирования БД: ВЫКЛ'}
            </button>
            <button
              type="button"
              onClick={handleResetAllDbs}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 transition-colors"
              title="Восстановить исходные табличные значения"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Сброс БД
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors"
              aria-label="Закрыть справочник"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1 px-5 pt-2.5 border-b border-slate-200 bg-white overflow-x-auto">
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
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-600">
                  Таблица 6.12 — Состав и характеристики твердого, жидкого и газообразного топлива. Все ячейки доступны для редактирования.
                </p>
                <button
                  type="button"
                  onClick={addCustomFuel}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-sky-700 text-white hover:bg-sky-800"
                >
                  <Plus className="w-3.5 h-3.5" /> Добавить топливо
                </button>
              </div>
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-left">
                    <th className="py-2 pr-2 font-medium">Бассейн / Вид топлива</th>
                    <th className="py-2 px-1.5 font-medium">Марка</th>
                    <th className="py-2 px-1.5 font-medium text-right">W^p, %</th>
                    <th className="py-2 px-1.5 font-medium text-right">A^p, %</th>
                    <th className="py-2 px-1.5 font-medium text-right">S^p, %</th>
                    <th className="py-2 px-1.5 font-medium text-right">Q_н, МДж/кг</th>
                    <th className="py-2 px-1.5 font-medium text-right">L_г^0, м³/кг</th>
                    <th className="py-2 px-1.5 font-medium text-right">η'_SO2</th>
                    <th className="py-2 pl-2 font-medium text-right">Действие</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {fuelsDb.map((fuel) => {
                    const active = fuel.id === selectedFuelId;
                    return (
                      <tr
                        key={fuel.id}
                        className={`transition-colors ${
                          active ? 'bg-sky-50/80' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-2 pr-2 text-slate-900 font-medium">
                          {editMode ? (
                            <input
                              type="text"
                              value={fuel.basin}
                              onChange={(e) => {
                                updateFuelField(fuel.id, 'basin', e.target.value);
                                updateFuelField(fuel.id, 'name', `${e.target.value} (${fuel.mark})`);
                              }}
                              className="w-full px-1.5 py-1 text-xs border border-slate-200 rounded bg-white"
                            />
                          ) : (
                            fuel.basin
                          )}
                        </td>
                        <td className="py-2 px-1.5 font-mono text-slate-800">
                          {editMode ? (
                            <input
                              type="text"
                              value={fuel.mark}
                              onChange={(e) => updateFuelField(fuel.id, 'mark', e.target.value)}
                              className="w-20 px-1.5 py-1 text-xs font-mono border border-slate-200 rounded bg-white"
                            />
                          ) : (
                            fuel.mark
                          )}
                        </td>
                        <td className="py-2 px-1.5 font-mono tabular-nums text-right">
                          {editMode ? (
                            <input
                              type="number"
                              step="0.1"
                              value={fuel.Wp}
                              onChange={(e) => updateFuelField(fuel.id, 'Wp', Number(e.target.value))}
                              className="w-16 px-1.5 py-1 text-xs font-mono text-right border border-slate-200 rounded bg-white"
                            />
                          ) : (
                            fmtNum(fuel.Wp, 1)
                          )}
                        </td>
                        <td className="py-2 px-1.5 font-mono tabular-nums text-right">
                          {editMode ? (
                            <input
                              type="number"
                              step="0.1"
                              value={fuel.Ap}
                              onChange={(e) => updateFuelField(fuel.id, 'Ap', Number(e.target.value))}
                              className="w-16 px-1.5 py-1 text-xs font-mono text-right border border-slate-200 rounded bg-white"
                            />
                          ) : (
                            fmtNum(fuel.Ap, 1)
                          )}
                        </td>
                        <td className="py-2 px-1.5 font-mono tabular-nums text-right">
                          {editMode ? (
                            <input
                              type="number"
                              step="0.05"
                              value={fuel.Sp}
                              onChange={(e) => updateFuelField(fuel.id, 'Sp', Number(e.target.value))}
                              className="w-16 px-1.5 py-1 text-xs font-mono text-right border border-slate-200 rounded bg-white"
                            />
                          ) : (
                            fmtNum(fuel.Sp, 2)
                          )}
                        </td>
                        <td className="py-2 px-1.5 font-mono tabular-nums text-right font-medium">
                          {editMode ? (
                            <input
                              type="number"
                              step="0.1"
                              value={fuel.Qn}
                              onChange={(e) => updateFuelField(fuel.id, 'Qn', Number(e.target.value))}
                              className="w-18 px-1.5 py-1 text-xs font-mono text-right border border-slate-200 rounded bg-white"
                            />
                          ) : (
                            fmtNum(fuel.Qn, 2)
                          )}
                        </td>
                        <td className="py-2 px-1.5 font-mono tabular-nums text-right">
                          {editMode ? (
                            <input
                              type="number"
                              step="0.05"
                              value={fuel.L0g}
                              onChange={(e) => updateFuelField(fuel.id, 'L0g', Number(e.target.value))}
                              className="w-16 px-1.5 py-1 text-xs font-mono text-right border border-slate-200 rounded bg-white"
                            />
                          ) : (
                            fmtNum(fuel.L0g, 2)
                          )}
                        </td>
                        <td className="py-2 px-1.5 font-mono tabular-nums text-right">
                          {editMode ? (
                            <input
                              type="number"
                              step="0.05"
                              value={fuel.etaSO2Primary}
                              onChange={(e) =>
                                updateFuelField(fuel.id, 'etaSO2Primary', Number(e.target.value))
                              }
                              className="w-16 px-1.5 py-1 text-xs font-mono text-right border border-slate-200 rounded bg-white"
                            />
                          ) : (
                            fmtNum(fuel.etaSO2Primary, 2)
                          )}
                        </td>
                        <td className="py-2 pl-2 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectFuel(fuel);
                              onClose();
                            }}
                            className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                              active
                                ? 'bg-sky-700 text-white'
                                : 'bg-sky-50 text-sky-700 hover:bg-sky-100'
                            }`}
                          >
                            {active ? (
                              <span className="inline-flex items-center gap-1">
                                <Check className="w-3 h-3" /> Применено
                              </span>
                            ) : (
                              'Применить'
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'furnaces' && (
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-left">
                  <th className="py-2 pr-2 font-medium">Тип топочного устройства</th>
                  <th className="py-2 px-1.5 font-medium text-right">f</th>
                  <th className="py-2 px-1.5 font-medium text-right">K_CO</th>
                  <th className="py-2 px-1.5 font-medium text-right">α</th>
                  <th className="py-2 px-1.5 font-medium text-right">q_3, %</th>
                  <th className="py-2 px-1.5 font-medium text-right">q_4, %</th>
                  <th className="py-2 px-1.5 font-medium text-right">R</th>
                  <th className="py-2 pl-2 font-medium text-right">Действие</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {furnacesDb.map((furnace) => {
                  const active = furnace.id === selectedFurnaceId;
                  return (
                    <tr
                      key={furnace.id}
                      className={`transition-colors ${
                        active ? 'bg-sky-50/80' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2 pr-2">
                        {editMode ? (
                          <input
                            type="text"
                            value={furnace.name}
                            onChange={(e) => updateFurnaceField(furnace.id, 'name', e.target.value)}
                            className="w-full px-1.5 py-1 text-xs border border-slate-200 rounded bg-white font-medium"
                          />
                        ) : (
                          <div className="text-slate-900 font-medium">{furnace.name}</div>
                        )}
                        <div className="text-[11px] text-slate-500 mt-0.5">{furnace.description}</div>
                      </td>
                      <td className="py-2 px-1.5 font-mono tabular-nums text-right">
                        {editMode ? (
                          <input
                            type="number"
                            step="0.0005"
                            value={furnace.f}
                            onChange={(e) => updateFurnaceField(furnace.id, 'f', Number(e.target.value))}
                            className="w-18 px-1.5 py-1 text-xs font-mono text-right border border-slate-200 rounded bg-white"
                          />
                        ) : (
                          fmtNum(furnace.f, 4)
                        )}
                      </td>
                      <td className="py-2 px-1.5 font-mono tabular-nums text-right">
                        {editMode ? (
                          <input
                            type="number"
                            step="0.5"
                            value={furnace.Kco}
                            onChange={(e) => updateFurnaceField(furnace.id, 'Kco', Number(e.target.value))}
                            className="w-16 px-1.5 py-1 text-xs font-mono text-right border border-slate-200 rounded bg-white"
                          />
                        ) : (
                          fmtNum(furnace.Kco, 2)
                        )}
                      </td>
                      <td className="py-2 px-1.5 font-mono tabular-nums text-right">
                        {editMode ? (
                          <input
                            type="number"
                            step="0.05"
                            value={furnace.alpha}
                            onChange={(e) => updateFurnaceField(furnace.id, 'alpha', Number(e.target.value))}
                            className="w-16 px-1.5 py-1 text-xs font-mono text-right border border-slate-200 rounded bg-white"
                          />
                        ) : (
                          fmtNum(furnace.alpha, 2)
                        )}
                      </td>
                      <td className="py-2 px-1.5 font-mono tabular-nums text-right">
                        {editMode ? (
                          <input
                            type="number"
                            step="0.1"
                            value={furnace.q3}
                            onChange={(e) => updateFurnaceField(furnace.id, 'q3', Number(e.target.value))}
                            className="w-16 px-1.5 py-1 text-xs font-mono text-right border border-slate-200 rounded bg-white"
                          />
                        ) : (
                          fmtNum(furnace.q3, 2)
                        )}
                      </td>
                      <td className="py-2 px-1.5 font-mono tabular-nums text-right">
                        {editMode ? (
                          <input
                            type="number"
                            step="0.5"
                            value={furnace.q4}
                            onChange={(e) => updateFurnaceField(furnace.id, 'q4', Number(e.target.value))}
                            className="w-16 px-1.5 py-1 text-xs font-mono text-right border border-slate-200 rounded bg-white"
                          />
                        ) : (
                          fmtNum(furnace.q4, 1)
                        )}
                      </td>
                      <td className="py-2 px-1.5 font-mono tabular-nums text-right">
                        {editMode ? (
                          <input
                            type="number"
                            step="0.05"
                            value={furnace.R}
                            onChange={(e) => updateFurnaceField(furnace.id, 'R', Number(e.target.value))}
                            className="w-16 px-1.5 py-1 text-xs font-mono text-right border border-slate-200 rounded bg-white"
                          />
                        ) : (
                          fmtNum(furnace.R, 2)
                        )}
                      </td>
                      <td className="py-2 pl-2 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectFurnace(furnace);
                            onClose();
                          }}
                          className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                            active
                              ? 'bg-sky-700 text-white'
                              : 'bg-sky-50 text-sky-700 hover:bg-sky-100'
                          }`}
                        >
                          {active ? 'Применено' : 'Применить'}
                        </button>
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
                  <th className="py-2 pl-2 font-medium text-right">Действие</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {collectorsDb.map((col) => {
                  const active = col.id === selectedCollectorId;
                  return (
                    <tr
                      key={col.id}
                      className={`transition-colors ${
                        active ? 'bg-sky-50/80' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2 pr-3 text-slate-900 font-medium">
                        {editMode ? (
                          <input
                            type="text"
                            value={col.name}
                            onChange={(e) => updateCollectorField(col.id, 'name', e.target.value)}
                            className="w-full px-1.5 py-1 text-xs border border-slate-200 rounded bg-white"
                          />
                        ) : (
                          col.name
                        )}
                      </td>
                      <td className="py-2 px-2 font-mono tabular-nums text-right text-slate-600">
                        {col.rangeText}
                      </td>
                      <td className="py-2 px-2 font-mono tabular-nums text-right font-medium text-slate-900">
                        {editMode ? (
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            max="0.999"
                            value={col.defaultEtaZ}
                            onChange={(e) =>
                              updateCollectorField(col.id, 'defaultEtaZ', Number(e.target.value))
                            }
                            className="w-18 px-1.5 py-1 text-xs font-mono text-right border border-slate-200 rounded bg-white"
                          />
                        ) : (
                          fmtNum(col.defaultEtaZ, 2)
                        )}
                      </td>
                      <td className="py-2 px-2 font-mono tabular-nums text-right text-slate-700">
                        {editMode ? (
                          <input
                            type="number"
                            step="0.05"
                            value={col.etaSO2Secondary}
                            onChange={(e) =>
                              updateCollectorField(col.id, 'etaSO2Secondary', Number(e.target.value))
                            }
                            className="w-16 px-1.5 py-1 text-xs font-mono text-right border border-slate-200 rounded bg-white"
                          />
                        ) : (
                          fmtNum(col.etaSO2Secondary, 2)
                        )}
                      </td>
                      <td className="py-2 px-2 font-mono tabular-nums text-right text-slate-700">
                        {editMode ? (
                          <input
                            type="number"
                            step="10"
                            value={col.pressureDropPa}
                            onChange={(e) =>
                              updateCollectorField(col.id, 'pressureDropPa', Number(e.target.value))
                            }
                            className="w-20 px-1.5 py-1 text-xs font-mono text-right border border-slate-200 rounded bg-white"
                          />
                        ) : (
                          col.pressureDropPa
                        )}
                      </td>
                      <td className="py-2 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectCollector(col);
                            onClose();
                          }}
                          className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                            active
                              ? 'bg-sky-700 text-white'
                              : 'bg-sky-50 text-sky-700 hover:bg-sky-100'
                          }`}
                        >
                          {active ? 'Применено' : 'Применить'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {activeTab === 'norms' && (
            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-sky-50 border border-sky-200 text-xs text-sky-900">
                Все нормативы ПДК_мр, ПДК_сс, класс опасности, показатели α_i, A_i и ставки налога n_i для текущего варианта расчета редактируются напрямую в левой панели в разделе <strong>«7. ПДК, классы, экономика и золоуловитель»</strong>.
              </div>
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
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['ALL', 'Россия', 'Беларусь', 'Украина', 'Молдова'] as const).map((country) => (
                    <button
                      key={country}
                      type="button"
                      onClick={() => setCountryFilter(country)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                        countryFilter === country
                          ? 'bg-sky-700 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {country === 'ALL'
                        ? `Все (${citiesDb.length})`
                        : `${country} (${citiesDb.filter((c) => c.country === country).length})`}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={citySearch}
                    onChange={(e) => setCitySearch(e.target.value)}
                    placeholder="Поиск города (Кишинев, Минск, Киев)..."
                    className="w-56 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-sky-600"
                  />
                  <button
                    type="button"
                    onClick={addCustomCity}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md bg-sky-700 text-white hover:bg-sky-800"
                  >
                    <Plus className="w-3.5 h-3.5" /> Добавить город
                  </button>
                </div>
              </div>

              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-left">
                    <th className="py-2 pr-2 font-medium">Город</th>
                    <th className="py-2 px-1.5 font-medium">Страна</th>
                    <th className="py-2 px-1.5 font-medium text-right">Коэфф. A</th>
                    <th className="py-2 px-1.5 font-medium text-right">t_в, °C</th>
                    <th className="py-2 px-1.5 font-medium text-right">η_р</th>
                    <th className="py-2 px-1.5 font-medium text-center">Роза ветров (С/СВ/В/ЮВ/Ю/ЮЗ/З/СЗ), %</th>
                    <th className="py-2 pl-2 font-medium text-right">Действие</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCities.map((city) => {
                    const active = city.id === selectedCityId;
                    const wr = city.windRose;
                    return (
                      <tr
                        key={city.id}
                        className={`transition-colors ${
                          active ? 'bg-sky-50/80' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-2 pr-2 text-slate-900 font-medium">
                          {editMode ? (
                            <input
                              type="text"
                              value={city.city}
                              onChange={(e) => updateCityField(city.id, 'city', e.target.value)}
                              className="w-32 px-1.5 py-1 text-xs border border-slate-200 rounded bg-white"
                            />
                          ) : (
                            city.city
                          )}
                        </td>
                        <td className="py-2 px-1.5 text-slate-700">{city.country}</td>
                        <td className="py-2 px-1.5 font-mono tabular-nums text-right">
                          {editMode ? (
                            <input
                              type="number"
                              step="10"
                              value={city.A}
                              onChange={(e) => updateCityField(city.id, 'A', Number(e.target.value))}
                              className="w-16 px-1.5 py-1 text-xs font-mono text-right border border-slate-200 rounded bg-white"
                            />
                          ) : (
                            city.A
                          )}
                        </td>
                        <td className="py-2 px-1.5 font-mono tabular-nums text-right">
                          {editMode ? (
                            <input
                              type="number"
                              step="0.1"
                              value={city.tAir}
                              onChange={(e) => updateCityField(city.id, 'tAir', Number(e.target.value))}
                              className="w-16 px-1.5 py-1 text-xs font-mono text-right border border-slate-200 rounded bg-white"
                            />
                          ) : (
                            fmtNum(city.tAir, 1)
                          )}
                        </td>
                        <td className="py-2 px-1.5 font-mono tabular-nums text-right">
                          {editMode ? (
                            <input
                              type="number"
                              step="0.05"
                              value={city.etaRelief}
                              onChange={(e) =>
                                updateCityField(city.id, 'etaRelief', Number(e.target.value))
                              }
                              className="w-14 px-1.5 py-1 text-xs font-mono text-right border border-slate-200 rounded bg-white"
                            />
                          ) : (
                            fmtNum(city.etaRelief, 1)
                          )}
                        </td>
                        <td className="py-2 px-1.5 font-mono tabular-nums text-center text-[11px] text-slate-600">
                          {wr.N}/{wr.NE}/{wr.E}/{wr.SE}/{wr.S}/{wr.SW}/{wr.W}/{wr.NW}
                        </td>
                        <td className="py-2 pl-2 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectCity(city);
                              onClose();
                            }}
                            className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                              active
                                ? 'bg-sky-700 text-white'
                                : 'bg-sky-50 text-sky-700 hover:bg-sky-100'
                            }`}
                          >
                            {active ? 'Применено' : 'Применить'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
