// Справочные базы данных по главе VI учебного пособия «Теплоснабжение и вентиляция. Курсовое и дипломное проектирование»
// под ред. проф. Б. М. Хрусталева (М.: Изд-во АСВ, 2005) и методике ОНД-86

export type FuelCategory = 'hard_coal' | 'anthracite' | 'brown_coal' | 'wood' | 'fuel_oil' | 'natural_gas';

export interface FuelRecord {
  id: string;
  basin: string;
  mark: string;
  name: string;
  category: FuelCategory;
  /** Группа топлива для графика рис. 6.2 (1 — газ/мазут, 2 — антрацит, 3 — бурый уголь, 4 — каменный уголь) */
  no2CurveGroup: 1 | 2 | 3 | 4;
  /** Влажность рабочего топлива W^p, % */
  Wp: number;
  /** Зольность рабочего топлива A^p, % (для газа = 0) */
  Ap: number;
  /** Содержание серы в рабочем топливе S^p, % (для газа = 0) */
  Sp: number;
  /** Низшая теплота сгорания Q_н^p, МДж/кг (для газа МДж/м³) */
  Qn: number;
  /** Теоретический объем сухих дымовых газов L_г^0 (V_г^0), м³/кг (для газа м³/м³) */
  L0g: number;
  /** Доля оксидов серы, связываемых летучей золой в котле η'_SO2 */
  etaSO2Primary: number;
}

/**
 * Таблица 6.12 — Характеристики основных видов топлива (Хрусталев Б.М., стр. 475–477)
 */
export const FUEL_DATABASE: FuelRecord[] = [
  // Горловский бассейн
  {
    id: 'gorlovsky_dm',
    basin: 'Горловский бассейн',
    mark: 'ДМ',
    name: 'Уголь каменный ДМ (Горловский бассейн)',
    category: 'hard_coal',
    no2CurveGroup: 4,
    Wp: 10.0,
    Ap: 10.8,
    Sp: 0.3,
    Qn: 24.44,
    L0g: 6.86,
    etaSO2Primary: 0.1,
  },
  {
    id: 'gorlovsky_a',
    basin: 'Горловский бассейн',
    mark: 'А',
    name: 'Антрацит А (Горловский бассейн)',
    category: 'anthracite',
    no2CurveGroup: 2,
    Wp: 5.5,
    Ap: 16.0,
    Sp: 0.3,
    Qn: 25.92,
    L0g: 7.05,
    etaSO2Primary: 0.1,
  },
  // Донецкий бассейн
  {
    id: 'donetsk_parsh',
    basin: 'Донецкий бассейн',
    mark: 'ПАРШ',
    name: 'Полуантрацит ПАРШ (Донецкий бассейн)',
    category: 'anthracite',
    no2CurveGroup: 2,
    Wp: 7.0,
    Ap: 16.7,
    Sp: 2.0,
    Qn: 26.25,
    L0g: 7.49,
    etaSO2Primary: 0.1,
  },
  {
    id: 'donetsk_arsh',
    basin: 'Донецкий бассейн',
    mark: 'АРШ',
    name: 'Антрацит АРШ (Донецкий бассейн)',
    category: 'anthracite',
    no2CurveGroup: 2,
    Wp: 7.0,
    Ap: 18.6,
    Sp: 1.7,
    Qn: 24.91,
    L0g: 7.12,
    etaSO2Primary: 0.1,
  },
  {
    id: 'donetsk_tr',
    basin: 'Донецкий бассейн',
    mark: 'ТР',
    name: 'Уголь тощий ТР (Донецкий бассейн)',
    category: 'hard_coal',
    no2CurveGroup: 4,
    Wp: 6.0,
    Ap: 18.8,
    Sp: 2.3,
    Qn: 25.46,
    L0g: 7.31,
    etaSO2Primary: 0.1,
  },
  {
    id: 'donetsk_gr',
    basin: 'Донецкий бассейн',
    mark: 'ГР',
    name: 'Уголь газовый ГР (Донецкий бассейн)',
    category: 'hard_coal',
    no2CurveGroup: 4,
    Wp: 9.0,
    Ap: 20.9,
    Sp: 3.1,
    Qn: 22.48,
    L0g: 6.53,
    etaSO2Primary: 0.1,
  },
  {
    id: 'donetsk_dr',
    basin: 'Донецкий бассейн',
    mark: 'ДР',
    name: 'Уголь длиннопламенный ДР (Донецкий бассейн)',
    category: 'hard_coal',
    no2CurveGroup: 4,
    Wp: 13.0,
    Ap: 21.7,
    Sp: 3.5,
    Qn: 19.72,
    L0g: 5.84,
    etaSO2Primary: 0.1,
  },
  // Кузнецкий бассейн
  {
    id: 'kuznetsk_dr',
    basin: 'Кузнецкий бассейн',
    mark: 'ДР',
    name: 'Уголь длиннопламенный ДР (Кузнецкий бассейн)',
    category: 'hard_coal',
    no2CurveGroup: 4,
    Wp: 12.0,
    Ap: 13.2,
    Sp: 0.4,
    Qn: 22.94,
    L0g: 6.62,
    etaSO2Primary: 0.1,
  },
  {
    id: 'kuznetsk_gr',
    basin: 'Кузнецкий бассейн',
    mark: 'ГР',
    name: 'Уголь газовый ГР (Кузнецкий бассейн)',
    category: 'hard_coal',
    no2CurveGroup: 4,
    Wp: 8.5,
    Ap: 12.8,
    Sp: 0.5,
    Qn: 25.92,
    L0g: 7.32,
    etaSO2Primary: 0.1,
  },
  {
    id: 'kuznetsk_ss',
    basin: 'Кузнецкий бассейн',
    mark: 'ССР',
    name: 'Уголь слабоспекающийся ССР (Кузнецкий бассейн)',
    category: 'hard_coal',
    no2CurveGroup: 4,
    Wp: 8.5,
    Ap: 13.8,
    Sp: 0.4,
    Qn: 25.96,
    L0g: 7.26,
    etaSO2Primary: 0.1,
  },
  {
    id: 'kuznetsk_tr',
    basin: 'Кузнецкий бассейн',
    mark: 'ТР',
    name: 'Уголь тощий ТР (Кузнецкий бассейн)',
    category: 'hard_coal',
    no2CurveGroup: 4,
    Wp: 7.5,
    Ap: 15.7,
    Sp: 0.5,
    Qn: 26.29,
    L0g: 7.30,
    etaSO2Primary: 0.1,
  },
  // Карагандинский бассейн
  {
    id: 'karaganda_kr',
    basin: 'Карагандинский бассейн',
    mark: 'КР',
    name: 'Уголь коксовый КР (Карагандинский бассейн)',
    category: 'hard_coal',
    no2CurveGroup: 4,
    Wp: 7.5,
    Ap: 25.9,
    Sp: 0.8,
    Qn: 21.85,
    L0g: 6.26,
    etaSO2Primary: 0.1,
  },
  {
    id: 'karaganda_b',
    basin: 'Карагандинский бассейн',
    mark: 'Б',
    name: 'Уголь бурый Б (Карагандинский бассейн)',
    category: 'brown_coal',
    no2CurveGroup: 3,
    Wp: 20.0,
    Ap: 18.4,
    Sp: 0.6,
    Qn: 17.50,
    L0g: 5.21,
    etaSO2Primary: 0.15,
  },
  // Экибастузский бассейн
  {
    id: 'ekibastuz_ssr',
    basin: 'Экибастузский бассейн',
    mark: 'ССР',
    name: 'Уголь каменный ССР (Экибастузский бассейн)',
    category: 'hard_coal',
    no2CurveGroup: 4,
    Wp: 6.5,
    Ap: 38.4,
    Sp: 0.7,
    Qn: 16.96,
    L0g: 5.01,
    etaSO2Primary: 0.1,
  },
  // Челябинский бассейн
  {
    id: 'chelyabinsk_b3r',
    basin: 'Челябинский бассейн',
    mark: 'Б3Р',
    name: 'Уголь бурый Б3Р (Челябинский бассейн)',
    category: 'brown_coal',
    no2CurveGroup: 3,
    Wp: 18.0,
    Ap: 29.5,
    Sp: 1.2,
    Qn: 14.70,
    L0g: 4.54,
    etaSO2Primary: 0.15,
  },
  // Дрова, мазут, природный газ
  {
    id: 'firewood_40',
    basin: 'Древесное топливо',
    mark: 'Дрова',
    name: 'Дрова (влажность W^p = 40%)',
    category: 'wood',
    no2CurveGroup: 3,
    Wp: 40.0,
    Ap: 0.6,
    Sp: 0.0,
    Qn: 10.22,
    L0g: 3.45,
    etaSO2Primary: 0.0,
  },
  {
    id: 'fuel_oil_m100',
    basin: 'Жидкое топливо',
    mark: 'М100',
    name: 'Мазут топочный сернистый М100',
    category: 'fuel_oil',
    no2CurveGroup: 1,
    Wp: 3.0,
    Ap: 0.15,
    Sp: 1.8,
    Qn: 39.20,
    L0g: 10.62,
    etaSO2Primary: 0.02,
  },
  {
    id: 'fuel_oil_m40',
    basin: 'Жидкое топливо',
    mark: 'М40',
    name: 'Мазут топочный малосернистый М40',
    category: 'fuel_oil',
    no2CurveGroup: 1,
    Wp: 2.0,
    Ap: 0.10,
    Sp: 0.5,
    Qn: 40.15,
    L0g: 10.80,
    etaSO2Primary: 0.02,
  },
  {
    id: 'natural_gas',
    basin: 'Газообразное топливо',
    mark: 'ПГ',
    name: 'Природный газ (Уренгойское / Дашава)',
    category: 'natural_gas',
    no2CurveGroup: 1,
    Wp: 0.0,
    Ap: 0.0,
    Sp: 0.0,
    Qn: 35.80,
    L0g: 9.52,
    etaSO2Primary: 0.0,
  },
];

export interface FurnaceRecord {
  id: string;
  name: string;
  description: string;
  /** Коэффициент уноса золы f (табл. 6.13 / 6.14) */
  f: number;
  /** Коэффициент K_CO */
  Kco: number;
  /** Коэффициент избытка воздуха α */
  alpha: number;
  /** Потери теплоты от химической неполноты сгорания q_3, % */
  q3: number;
  /** Потери теплоты от механической неполноты сгорания q_4, % */
  q4: number;
  /** Коэффициент R, учитывающий долю потери теплоты q_3 за счет CO (твердое топливо = 1.0, мазут = 0.65, газ = 0.5) */
  R: number;
}

/**
 * Таблицы 6.13 и 6.14 — Характеристики топок и котлов (Хрусталев Б.М., стр. 478–479)
 */
export const FURNACE_DATABASE: FurnaceRecord[] = [
  {
    id: 'pneumomech_fixed_grate',
    name: 'Топка с пневмомеханическими забрасывателями и неподвижной решеткой',
    description: 'Слоевая топка котла с пневмомеханическими забрасывателями и неподвижной колосниковой решеткой (каменный уголь)',
    f: 0.0026,
    Kco: 0.7,
    alpha: 1.45,
    q3: 0.75,
    q4: 5.5,
    R: 1.0,
  },
  {
    id: 'pneumomech_chain_grate_anthracite',
    name: 'Топка с пневмомеханическими забрасывателями и цепной решеткой (антрацит / ПАРШ)',
    description: 'Слоевая топка с пневмомеханическими забрасывателями и решеткой обратного хода для антрацита и полуантрацита',
    f: 0.0036,
    Kco: 0.7,
    alpha: 1.35,
    q3: 1.0,
    q4: 12.0,
    R: 1.0,
  },
  {
    id: 'pneumomech_chain_grate_coal',
    name: 'Топка с пневмомеханическими забрасывателями и цепной решеткой (каменный уголь)',
    description: 'Слоевая топка с забрасывателями и движущейся цепной решеткой для каменного и бурого угля',
    f: 0.0030,
    Kco: 0.7,
    alpha: 1.40,
    q3: 0.5,
    q4: 6.0,
    R: 1.0,
  },
  {
    id: 'hand_stoked_fixed_grate',
    name: 'Топка с ручным обслуживанием и неподвижной решеткой',
    description: 'Слоевая топка с ручной загрузкой твердого топлива',
    f: 0.0015,
    Kco: 1.0,
    alpha: 1.50,
    q3: 2.0,
    q4: 7.0,
    R: 1.0,
  },
  {
    id: 'chain_grate_no_spreader',
    name: 'Топка с цепной решеткой прямого хода (без забрасывателей)',
    description: 'Механическая топка с беспровальной цепной решеткой прямого хода',
    f: 0.0020,
    Kco: 0.7,
    alpha: 1.40,
    q3: 0.5,
    q4: 8.0,
    R: 1.0,
  },
  {
    id: 'pulverized_coal_dry_ash',
    name: 'Камерная пылеугольная топка с твердым шлакоудалением',
    description: 'Факельное сжигание угольной пыли в камерной топке с твердым шлакоудалением',
    f: 0.0085,
    Kco: 0.3,
    alpha: 1.25,
    q3: 0.0,
    q4: 2.5,
    R: 1.0,
  },
  {
    id: 'chamber_fuel_oil',
    name: 'Камерная топка для сжигания мазута',
    description: 'Камерная топка с мазутными форсунками',
    f: 0.0095,
    Kco: 0.5,
    alpha: 1.15,
    q3: 0.2,
    q4: 0.0,
    R: 0.65,
  },
  {
    id: 'chamber_natural_gas',
    name: 'Камерная топка для сжигания природного газа',
    description: 'Камерная топка с газовыми горелками',
    f: 0.0,
    Kco: 0.5,
    alpha: 1.10,
    q3: 0.1,
    q4: 0.0,
    R: 0.50,
  },
];

export interface AshCollectorRecord {
  id: string;
  name: string;
  type: 'dry' | 'wet' | 'electro';
  /** Типовой диапазон КПД очистки */
  rangeText: string;
  /** Степень очистки золы η_з (доли единицы) */
  defaultEtaZ: number;
  /** Доля улавливания оксидов серы в золоуловителе η''_SO2 */
  etaSO2Secondary: number;
  /** Гидравлическое сопротивление аппарата P, Па */
  pressureDropPa: number;
}

/**
 * Таблица 6.10 — Характеристики золоуловителей (Хрусталев Б.М., стр. 471)
 */
export const ASH_COLLECTOR_DATABASE: AshCollectorRecord[] = [
  {
    id: 'dry_cyclone_078',
    name: 'Сухой циклон (типовой ЦН-15 / БЦУ, η_з = 0,78)',
    type: 'dry',
    rangeText: '0,70 – 0,85',
    defaultEtaZ: 0.78,
    etaSO2Secondary: 0.0,
    pressureDropPa: 250,
  },
  {
    id: 'dry_cyclone_098',
    name: 'Сухой высокоэффективный циклон / батарейный циклон (η_з = 0,98)',
    type: 'dry',
    rangeText: '0,85 – 0,98',
    defaultEtaZ: 0.98,
    etaSO2Secondary: 0.0,
    pressureDropPa: 250,
  },
  {
    id: 'battery_cyclone_084',
    name: 'Батарейный циклон БЦ-2 / ЦБ-254 (η_з = 0,84)',
    type: 'dry',
    rangeText: '0,80 – 0,88',
    defaultEtaZ: 0.84,
    etaSO2Secondary: 0.0,
    pressureDropPa: 250,
  },
  {
    id: 'wet_scrubber_mp_vti',
    name: 'Мокрый золоуловитель (скруббер МП-ВТИ, η_з = 0,93)',
    type: 'wet',
    rangeText: '0,90 – 0,95',
    defaultEtaZ: 0.93,
    etaSO2Secondary: 0.08,
    pressureDropPa: 900,
  },
  {
    id: 'venturi_scrubber',
    name: 'Скруббер Вентури с каплеуловителем (η_з = 0,96)',
    type: 'wet',
    rangeText: '0,95 – 0,98',
    defaultEtaZ: 0.96,
    etaSO2Secondary: 0.12,
    pressureDropPa: 1200,
  },
  {
    id: 'electrostatic_precipitator',
    name: 'Электрофильтр сухой (ЭГА / УГ, η_з = 0,99)',
    type: 'electro',
    rangeText: '0,98 – 0,995',
    defaultEtaZ: 0.99,
    etaSO2Secondary: 0.0,
    pressureDropPa: 200,
  },
  {
    id: 'no_collector',
    name: 'Без золоуловителя (η_з = 0)',
    type: 'dry',
    rangeText: '0,00',
    defaultEtaZ: 0.0,
    etaSO2Secondary: 0.0,
    pressureDropPa: 0,
  },
];

/**
 * Оцифрованные опорные точки графика рис. 6.2 (Хрусталев Б.М., стр. 480):
 * Зависимость удельного выброса оксидов азота K_NO2 (кг/ГДж) от тепловой мощности топки Q_p (МВт)
 * Группа 1: Природный газ и мазут
 * Группа 2: Антрацит и полуантрацит
 * Группа 3: Бурый уголь и дрова
 * Группа 4: Каменный уголь
 */
export interface No2CurvePoint {
  qMw: number;
  kNo2: number;
}

export const NO2_CURVES: Record<1 | 2 | 3 | 4, { name: string; color: string; points: No2CurvePoint[] }> = {
  1: {
    name: 'Кривая 1 — Природный газ и мазут',
    color: '#2563eb',
    points: [
      { qMw: 0.5, kNo2: 0.045 },
      { qMw: 1.0, kNo2: 0.055 },
      { qMw: 2.0, kNo2: 0.068 },
      { qMw: 5.0, kNo2: 0.088 },
      { qMw: 6.534, kNo2: 0.095 },
      { qMw: 10.0, kNo2: 0.110 },
      { qMw: 20.0, kNo2: 0.135 },
      { qMw: 50.0, kNo2: 0.175 },
      { qMw: 100.0, kNo2: 0.210 },
    ],
  },
  2: {
    name: 'Кривая 2 — Антрацит и полуантрацит',
    color: '#7c3aed',
    points: [
      { qMw: 0.5, kNo2: 0.065 },
      { qMw: 1.0, kNo2: 0.075 },
      { qMw: 2.0, kNo2: 0.085 },
      { qMw: 5.0, kNo2: 0.096 },
      { qMw: 6.9, kNo2: 0.100 },
      { qMw: 10.0, kNo2: 0.112 },
      { qMw: 20.0, kNo2: 0.140 },
      { qMw: 50.0, kNo2: 0.185 },
      { qMw: 100.0, kNo2: 0.225 },
    ],
  },
  3: {
    name: 'Кривая 3 — Бурый уголь и дрова',
    color: '#d97706',
    points: [
      { qMw: 0.5, kNo2: 0.085 },
      { qMw: 1.0, kNo2: 0.105 },
      { qMw: 2.0, kNo2: 0.125 },
      { qMw: 5.0, kNo2: 0.155 },
      { qMw: 6.534, kNo2: 0.168 },
      { qMw: 10.0, kNo2: 0.185 },
      { qMw: 20.0, kNo2: 0.215 },
      { qMw: 50.0, kNo2: 0.260 },
      { qMw: 100.0, kNo2: 0.300 },
    ],
  },
  4: {
    name: 'Кривая 4 — Каменный уголь',
    color: '#059669',
    points: [
      { qMw: 0.5, kNo2: 0.130 },
      { qMw: 1.0, kNo2: 0.160 },
      { qMw: 2.0, kNo2: 0.190 },
      { qMw: 5.0, kNo2: 0.228 },
      { qMw: 6.534, kNo2: 0.240 },
      { qMw: 10.0, kNo2: 0.262 },
      { qMw: 20.0, kNo2: 0.295 },
      { qMw: 50.0, kNo2: 0.345 },
      { qMw: 100.0, kNo2: 0.390 },
    ],
  },
};

/**
 * Логарифмическая интерполяция коэффициента K_NO2 (кг/ГДж) по графику рис. 6.2
 * @param qKw Тепловая мощность топки Q_p, кВт
 * @param group Номер кривой (1..4)
 */
export function interpolateKno2(qKw: number, group: 1 | 2 | 3 | 4): number {
  const qMw = Math.max(0.5, Math.min(100, qKw / 1000));
  const points = NO2_CURVES[group].points;

  if (qMw <= points[0].qMw) return points[0].kNo2;
  if (qMw >= points[points.length - 1].qMw) return points[points.length - 1].kNo2;

  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    if (qMw >= p1.qMw && qMw <= p2.qMw) {
      const logQ = Math.log10(qMw);
      const logQ1 = Math.log10(p1.qMw);
      const logQ2 = Math.log10(p2.qMw);
      const t = (logQ - logQ1) / (logQ2 - logQ1);
      const val = p1.kNo2 + t * (p2.kNo2 - p1.kNo2);
      return Number(val.toFixed(3));
    }
  }
  return 0.24;
}

export interface PollutantNormRecord {
  id: 'ash' | 'so2' | 'co' | 'no2';
  name: string;
  shortName: string;
  formula: string;
  /** ПДК максимально разовая ПДК_мр, мг/м³ (Приложение 6.3) */
  pdkMr: number;
  /** ПДК среднесуточная ПДК_сс, мг/м³ (Приложение 6.3) */
  pdkSs: number;
  /** Класс опасности (1..4) */
  hazardClass: 1 | 2 | 3 | 4;
  /** Показатель степени α_i для расчета КОП (1 кл. — 1.7; 2 кл. — 1.3; 3 кл. — 1.0; 4 кл. — 0.9) */
  alphaKop: number;
  /** Показатель относительной агрессивности A_i, усл. т/т (раздел 6) */
  aggressivenessAi: number;
  /** Ставка экологического налога n_i, у.е./т (2 кл. — 478.7; 3 кл. — 158.24; 4 кл. — 78.63) */
  taxRateNi: number;
}

/**
 * Приложения 6.3 и 6.4 — Нормативы ПДК, классы опасности, показатели КОП и экономические нормативы
 */
export const DEFAULT_POLLUTANT_NORMS: Record<'ash' | 'so2' | 'co' | 'no2', PollutantNormRecord> = {
  ash: {
    id: 'ash',
    name: 'Твердые частицы (летучая зола)',
    shortName: 'Зола',
    formula: 'Твердые частицы',
    pdkMr: 0.5,
    pdkSs: 0.15, // В некоторых вариантах БНТУ также используется 0.02 или 0.05 — редактируемо в интерфейсе
    hazardClass: 3,
    alphaKop: 1.0,
    aggressivenessAi: 25.0,
    taxRateNi: 158.24,
  },
  so2: {
    id: 'so2',
    name: 'Диоксид серы (сернистый ангидрид)',
    shortName: 'SO₂',
    formula: 'SO₂',
    pdkMr: 0.5,
    pdkSs: 0.05,
    hazardClass: 3,
    alphaKop: 1.0,
    aggressivenessAi: 16.5,
    taxRateNi: 158.24,
  },
  co: {
    id: 'co',
    name: 'Оксид углерода (угарный газ)',
    shortName: 'CO',
    formula: 'CO',
    pdkMr: 5.0,
    pdkSs: 3.0,
    hazardClass: 4,
    alphaKop: 0.9,
    aggressivenessAi: 1.0,
    taxRateNi: 78.63,
  },
  no2: {
    id: 'no2',
    name: 'Диоксид азота',
    shortName: 'NO₂',
    formula: 'NO₂',
    pdkMr: 0.085,
    pdkSs: 0.04,
    hazardClass: 2,
    alphaKop: 1.3,
    aggressivenessAi: 41.4,
    taxRateNi: 478.7,
  },
};

export interface WindRose8 {
  /** Север (С) */
  N: number;
  /** Северо-Восток (СВ) */
  NE: number;
  /** Восток (В) */
  E: number;
  /** Юго-Восток (ЮВ) */
  SE: number;
  /** Юг (Ю) */
  S: number;
  /** Юго-Запад (ЮЗ) */
  SW: number;
  /** Запад (З) */
  W: number;
  /** Северо-Запад (СЗ) */
  NW: number;
}

export interface CityClimatePreset {
  id: string;
  city: string;
  country: 'Беларусь' | 'Россия' | 'Украина' | 'Молдова';
  region: string;
  /** Коэффициент стратификации атмосферы A по ОНД-86 */
  A: number;
  /** Расчетная температура наружного воздуха наиболее жаркого месяца t_в, °C */
  tAir: number;
  /** Коэффициент рельефа местности η_р */
  etaRelief: number;
  /** Повторяемость направлений ветра P_p по 8 румбам, % */
  windRose: WindRose8;
}

/**
 * Климатические параметры городов России, Беларуси, Украины и Молдовы (г. Кишинев) по ОНД-86 и СНиП 23-01-99*
 */
export const CITY_CLIMATE_PRESETS: CityClimatePreset[] = [
  // ================= РОССИЯ =================
  {
    id: 'khabarovsk',
    city: 'г. Хабаровск',
    country: 'Россия',
    region: 'Дальневосточный регион (A = 200)',
    A: 200,
    tAir: 25.1,
    etaRelief: 1.0,
    windRose: { N: 7, NE: 18, E: 6, SE: 5, S: 9, SW: 35, W: 12, NW: 8 },
  },
  {
    id: 'kaliningrad',
    city: 'г. Калининград',
    country: 'Россия',
    region: 'Северо-Западный регион (A = 160)',
    A: 160,
    tAir: 22.8,
    etaRelief: 1.0,
    windRose: { N: 7, NE: 7, E: 10, SE: 14, S: 14, SW: 19, W: 18, NW: 11 },
  },
  {
    id: 'moscow',
    city: 'г. Москва',
    country: 'Россия',
    region: 'Центральный регион ЕЧР (A = 140)',
    A: 140,
    tAir: 22.6,
    etaRelief: 1.0,
    windRose: { N: 10, NE: 8, E: 9, SE: 12, S: 14, SW: 17, W: 16, NW: 14 },
  },
  {
    id: 'spb',
    city: 'г. Санкт-Петербург',
    country: 'Россия',
    region: 'Северо-Западный регион (A = 160)',
    A: 160,
    tAir: 21.8,
    etaRelief: 1.0,
    windRose: { N: 8, NE: 11, E: 11, SE: 11, S: 12, SW: 17, W: 18, NW: 12 },
  },
  {
    id: 'novosibirsk',
    city: 'г. Новосибирск',
    country: 'Россия',
    region: 'Западная Сибирь (A = 200)',
    A: 200,
    tAir: 24.0,
    etaRelief: 1.0,
    windRose: { N: 9, NE: 10, E: 8, SE: 9, S: 16, SW: 26, W: 13, NW: 9 },
  },
  {
    id: 'ekaterinburg',
    city: 'г. Екатеринбург',
    country: 'Россия',
    region: 'Уральский регион (A = 160)',
    A: 160,
    tAir: 23.0,
    etaRelief: 1.0,
    windRose: { N: 8, NE: 6, E: 7, SE: 11, S: 12, SW: 18, W: 24, NW: 14 },
  },
  {
    id: 'kazan',
    city: 'г. Казань',
    country: 'Россия',
    region: 'Поволжье (A = 160)',
    A: 160,
    tAir: 24.3,
    etaRelief: 1.0,
    windRose: { N: 11, NE: 7, E: 8, SE: 12, S: 18, SW: 16, W: 15, NW: 13 },
  },
  {
    id: 'nizhny_novgorod',
    city: 'г. Нижний Новгород',
    country: 'Россия',
    region: 'Волго-Вятский регион (A = 140)',
    A: 140,
    tAir: 23.5,
    etaRelief: 1.0,
    windRose: { N: 9, NE: 7, E: 8, SE: 11, S: 16, SW: 19, W: 17, NW: 13 },
  },
  {
    id: 'samara',
    city: 'г. Самара',
    country: 'Россия',
    region: 'Среднее Поволжье (A = 160)',
    A: 160,
    tAir: 25.4,
    etaRelief: 1.0,
    windRose: { N: 10, NE: 11, E: 12, SE: 11, S: 12, SW: 16, W: 15, NW: 13 },
  },
  {
    id: 'rostov_on_don',
    city: 'г. Ростов-на-Дону',
    country: 'Россия',
    region: 'Южный регион (A = 200)',
    A: 200,
    tAir: 27.6,
    etaRelief: 1.0,
    windRose: { N: 7, NE: 14, E: 25, SE: 8, S: 6, SW: 14, W: 17, NW: 9 },
  },
  {
    id: 'krasnodar',
    city: 'г. Краснодар',
    country: 'Россия',
    region: 'Северный Кавказ / Кубань (A = 200)',
    A: 200,
    tAir: 28.1,
    etaRelief: 1.0,
    windRose: { N: 6, NE: 21, E: 24, SE: 7, S: 6, SW: 13, W: 15, NW: 8 },
  },
  {
    id: 'voronezh',
    city: 'г. Воронеж',
    country: 'Россия',
    region: 'Центрально-Черноземный регион (A = 160)',
    A: 160,
    tAir: 24.9,
    etaRelief: 1.0,
    windRose: { N: 10, NE: 9, E: 11, SE: 11, S: 12, SW: 16, W: 18, NW: 13 },
  },
  {
    id: 'volgograd',
    city: 'г. Волгоград',
    country: 'Россия',
    region: 'Нижнее Поволжье (A = 200)',
    A: 200,
    tAir: 28.2,
    etaRelief: 1.0,
    windRose: { N: 10, NE: 15, E: 16, SE: 12, S: 8, SW: 12, W: 14, NW: 13 },
  },
  {
    id: 'saratov',
    city: 'г. Саратов',
    country: 'Россия',
    region: 'Поволжье (A = 160)',
    A: 160,
    tAir: 26.2,
    etaRelief: 1.0,
    windRose: { N: 11, NE: 10, E: 11, SE: 13, S: 11, SW: 13, W: 16, NW: 15 },
  },
  {
    id: 'perm',
    city: 'г. Пермь',
    country: 'Россия',
    region: 'Прикамье / Урал (A = 160)',
    A: 160,
    tAir: 22.7,
    etaRelief: 1.0,
    windRose: { N: 9, NE: 7, E: 8, SE: 11, S: 16, SW: 21, W: 16, NW: 12 },
  },
  {
    id: 'ufa',
    city: 'г. Уфа',
    country: 'Россия',
    region: 'Южный Урал / Башкортостан (A = 160)',
    A: 160,
    tAir: 24.4,
    etaRelief: 1.0,
    windRose: { N: 12, NE: 7, E: 6, SE: 10, S: 22, SW: 18, W: 13, NW: 12 },
  },
  {
    id: 'chelyabinsk',
    city: 'г. Челябинск',
    country: 'Россия',
    region: 'Южный Урал (A = 160)',
    A: 160,
    tAir: 23.8,
    etaRelief: 1.0,
    windRose: { N: 10, NE: 7, E: 7, SE: 10, S: 15, SW: 19, W: 18, NW: 14 },
  },
  {
    id: 'tyumen',
    city: 'г. Тюмень',
    country: 'Россия',
    region: 'Западная Сибирь (A = 200)',
    A: 200,
    tAir: 23.1,
    etaRelief: 1.0,
    windRose: { N: 10, NE: 8, E: 8, SE: 11, S: 14, SW: 19, W: 17, NW: 13 },
  },
  {
    id: 'omsk',
    city: 'г. Омск',
    country: 'Россия',
    region: 'Западная Сибирь (A = 200)',
    A: 200,
    tAir: 24.2,
    etaRelief: 1.0,
    windRose: { N: 9, NE: 9, E: 9, SE: 10, S: 14, SW: 21, W: 16, NW: 12 },
  },
  {
    id: 'krasnoyarsk',
    city: 'г. Красноярск',
    country: 'Россия',
    region: 'Восточная Сибирь (A = 200)',
    A: 200,
    tAir: 23.4,
    etaRelief: 1.0,
    windRose: { N: 5, NE: 9, E: 12, SE: 7, S: 7, SW: 31, W: 21, NW: 8 },
  },
  {
    id: 'irkutsk',
    city: 'г. Иркутск',
    country: 'Россия',
    region: 'Восточная Сибирь / Прибайкалье (A = 200)',
    A: 200,
    tAir: 22.9,
    etaRelief: 1.0,
    windRose: { N: 6, NE: 5, E: 10, SE: 25, S: 8, SW: 6, W: 14, NW: 26 },
  },
  {
    id: 'vladivostok',
    city: 'г. Владивосток',
    country: 'Россия',
    region: 'Приморский край (A = 200)',
    A: 200,
    tAir: 23.6,
    etaRelief: 1.0,
    windRose: { N: 22, NE: 6, E: 6, SE: 27, S: 16, SW: 5, W: 4, NW: 14 },
  },
  {
    id: 'arkhangelsk',
    city: 'г. Архангельск',
    country: 'Россия',
    region: 'Европейский Север (A = 160)',
    A: 160,
    tAir: 20.4,
    etaRelief: 1.0,
    windRose: { N: 11, NE: 10, E: 12, SE: 15, S: 15, SW: 14, W: 11, NW: 12 },
  },
  {
    id: 'murmansk',
    city: 'г. Мурманск',
    country: 'Россия',
    region: 'Кольский полуостров (A = 160)',
    A: 160,
    tAir: 17.6,
    etaRelief: 1.0,
    windRose: { N: 14, NE: 9, E: 6, SE: 9, S: 25, SW: 18, W: 9, NW: 10 },
  },

  // ================= БЕЛАРУСЬ =================
  {
    id: 'minsk',
    city: 'г. Минск',
    country: 'Беларусь',
    region: 'Республика Беларусь, Минская обл. (A = 160)',
    A: 160,
    tAir: 22.1,
    etaRelief: 1.0,
    windRose: { N: 8, NE: 7, E: 10, SE: 13, S: 13, SW: 16, W: 18, NW: 15 },
  },
  {
    id: 'brest',
    city: 'г. Брест',
    country: 'Беларусь',
    region: 'Республика Беларусь, Брестская обл. (A = 160)',
    A: 160,
    tAir: 23.3,
    etaRelief: 1.0,
    windRose: { N: 8, NE: 7, E: 11, SE: 13, S: 12, SW: 16, W: 19, NW: 14 },
  },
  {
    id: 'vitebsk',
    city: 'г. Витебск',
    country: 'Беларусь',
    region: 'Республика Беларусь, Витебская обл. (A = 160)',
    A: 160,
    tAir: 21.8,
    etaRelief: 1.0,
    windRose: { N: 9, NE: 8, E: 10, SE: 13, S: 15, SW: 16, W: 16, NW: 13 },
  },
  {
    id: 'gomel',
    city: 'г. Гомель',
    country: 'Беларусь',
    region: 'Республика Беларусь, Гомельская обл. (A = 160)',
    A: 160,
    tAir: 23.6,
    etaRelief: 1.0,
    windRose: { N: 9, NE: 8, E: 11, SE: 13, S: 13, SW: 15, W: 17, NW: 14 },
  },
  {
    id: 'grodno',
    city: 'г. Гродно',
    country: 'Беларусь',
    region: 'Республика Беларусь, Гродненская обл. (A = 160)',
    A: 160,
    tAir: 22.6,
    etaRelief: 1.0,
    windRose: { N: 8, NE: 7, E: 11, SE: 12, S: 13, SW: 16, W: 19, NW: 14 },
  },
  {
    id: 'mogilev',
    city: 'г. Могилев',
    country: 'Беларусь',
    region: 'Республика Беларусь, Могилевская обл. (A = 160)',
    A: 160,
    tAir: 22.3,
    etaRelief: 1.0,
    windRose: { N: 9, NE: 7, E: 10, SE: 13, S: 14, SW: 16, W: 17, NW: 14 },
  },
  {
    id: 'bobruisk',
    city: 'г. Бобруйск',
    country: 'Беларусь',
    region: 'Республика Беларусь, Могилевская обл. (A = 160)',
    A: 160,
    tAir: 22.8,
    etaRelief: 1.0,
    windRose: { N: 9, NE: 8, E: 10, SE: 13, S: 13, SW: 16, W: 17, NW: 14 },
  },
  {
    id: 'baranovichi',
    city: 'г. Барановичи',
    country: 'Беларусь',
    region: 'Республика Беларусь, Брестская обл. (A = 160)',
    A: 160,
    tAir: 22.5,
    etaRelief: 1.0,
    windRose: { N: 8, NE: 7, E: 10, SE: 13, S: 13, SW: 16, W: 18, NW: 15 },
  },
  {
    id: 'polotsk',
    city: 'г. Полоцк / Новополоцк',
    country: 'Беларусь',
    region: 'Республика Беларусь, Витебская обл. (A = 160)',
    A: 160,
    tAir: 21.7,
    etaRelief: 1.0,
    windRose: { N: 9, NE: 8, E: 10, SE: 13, S: 15, SW: 17, W: 15, NW: 13 },
  },
  {
    id: 'pinsk',
    city: 'г. Пинск',
    country: 'Беларусь',
    region: 'Республика Беларусь, Брестская обл. (A = 160)',
    A: 160,
    tAir: 23.4,
    etaRelief: 1.0,
    windRose: { N: 8, NE: 8, E: 11, SE: 13, S: 12, SW: 15, W: 19, NW: 14 },
  },

  // ================= УКРАИНА =================
  {
    id: 'kyiv',
    city: 'г. Киев',
    country: 'Украина',
    region: 'Центральная Украина (A = 160)',
    A: 160,
    tAir: 24.8,
    etaRelief: 1.0,
    windRose: { N: 11, NE: 8, E: 10, SE: 13, S: 12, SW: 13, W: 17, NW: 16 },
  },
  {
    id: 'kharkiv',
    city: 'г. Харьков',
    country: 'Украина',
    region: 'Северо-Восточная Украина (A = 160)',
    A: 160,
    tAir: 25.6,
    etaRelief: 1.0,
    windRose: { N: 10, NE: 11, E: 15, SE: 12, S: 10, SW: 12, W: 16, NW: 14 },
  },
  {
    id: 'odesa',
    city: 'г. Одесса',
    country: 'Украина',
    region: 'Южная Украина / Причерноморье (A = 200)',
    A: 200,
    tAir: 26.8,
    etaRelief: 1.0,
    windRose: { N: 17, NE: 12, E: 10, SE: 11, S: 13, SW: 11, W: 11, NW: 15 },
  },
  {
    id: 'dnipro',
    city: 'г. Днепр',
    country: 'Украина',
    region: 'Приднепровье (A = 200)',
    A: 200,
    tAir: 26.7,
    etaRelief: 1.0,
    windRose: { N: 13, NE: 12, E: 13, SE: 11, S: 11, SW: 13, W: 13, NW: 14 },
  },
  {
    id: 'donetsk',
    city: 'г. Донецк',
    country: 'Украина',
    region: 'Донбасс (A = 200)',
    A: 200,
    tAir: 26.5,
    etaRelief: 1.0,
    windRose: { N: 9, NE: 13, E: 21, SE: 11, S: 9, SW: 12, W: 14, NW: 11 },
  },
  {
    id: 'zaporizhzhia',
    city: 'г. Запорожье',
    country: 'Украина',
    region: 'Юго-Восточная Украина (A = 200)',
    A: 200,
    tAir: 27.2,
    etaRelief: 1.0,
    windRose: { N: 14, NE: 15, E: 13, SE: 9, S: 11, SW: 13, W: 12, NW: 13 },
  },
  {
    id: 'lviv',
    city: 'г. Львов',
    country: 'Украина',
    region: 'Западная Украина (A = 160)',
    A: 160,
    tAir: 22.8,
    etaRelief: 1.0,
    windRose: { N: 8, NE: 6, E: 10, SE: 14, S: 12, SW: 16, W: 20, NW: 14 },
  },
  {
    id: 'kryvyi_rih',
    city: 'г. Кривой Рог',
    country: 'Украина',
    region: 'Днепропетровская обл. (A = 200)',
    A: 200,
    tAir: 26.9,
    etaRelief: 1.0,
    windRose: { N: 15, NE: 13, E: 12, SE: 10, S: 11, SW: 12, W: 13, NW: 14 },
  },
  {
    id: 'mykolaiv',
    city: 'г. Николаев',
    country: 'Украина',
    region: 'Южная Украина (A = 200)',
    A: 200,
    tAir: 27.5,
    etaRelief: 1.0,
    windRose: { N: 16, NE: 13, E: 10, SE: 10, S: 13, SW: 12, W: 12, NW: 14 },
  },
  {
    id: 'vinnytsia',
    city: 'г. Винница',
    country: 'Украина',
    region: 'Подолье (A = 200)',
    A: 200,
    tAir: 24.2,
    etaRelief: 1.0,
    windRose: { N: 10, NE: 7, E: 10, SE: 13, S: 12, SW: 14, W: 18, NW: 16 },
  },
  {
    id: 'poltava',
    city: 'г. Полтава',
    country: 'Украина',
    region: 'Левобережная Украина (A = 200)',
    A: 200,
    tAir: 25.4,
    etaRelief: 1.0,
    windRose: { N: 11, NE: 11, E: 14, SE: 11, S: 11, SW: 13, W: 15, NW: 14 },
  },
  {
    id: 'chernihiv',
    city: 'г. Чернигов',
    country: 'Украина',
    region: 'Северная Украина (A = 160)',
    A: 160,
    tAir: 24.1,
    etaRelief: 1.0,
    windRose: { N: 10, NE: 8, E: 11, SE: 13, S: 12, SW: 14, W: 17, NW: 15 },
  },
  {
    id: 'kherson',
    city: 'г. Херсон',
    country: 'Украина',
    region: 'Нижнее Приднепровье (A = 200)',
    A: 200,
    tAir: 27.8,
    etaRelief: 1.0,
    windRose: { N: 15, NE: 14, E: 12, SE: 9, S: 12, SW: 12, W: 12, NW: 14 },
  },

  // ================= МОЛДОВА (КИШИНЕВ) =================
  {
    id: 'chisinau',
    city: 'г. Кишинев',
    country: 'Молдова',
    region: 'Республика Молдова (A = 200)',
    A: 200,
    tAir: 26.6,
    etaRelief: 1.0,
    windRose: { N: 16, NE: 10, E: 9, SE: 12, S: 11, SW: 10, W: 13, NW: 19 },
  },
  {
    id: 'balti',
    city: 'г. Бельцы',
    country: 'Молдова',
    region: 'Северная Молдова (A = 200)',
    A: 200,
    tAir: 25.8,
    etaRelief: 1.0,
    windRose: { N: 15, NE: 9, E: 10, SE: 13, S: 11, SW: 10, W: 13, NW: 19 },
  },
  {
    id: 'tiraspol',
    city: 'г. Тирасполь',
    country: 'Молдова',
    region: 'Приднестровье / Молдова (A = 200)',
    A: 200,
    tAir: 27.0,
    etaRelief: 1.0,
    windRose: { N: 16, NE: 11, E: 9, SE: 12, S: 12, SW: 10, W: 12, NW: 18 },
  },
];

export const COMPASS_DIRECTIONS: { key: keyof WindRose8; label: string; fullName: string; angleDeg: number }[] = [
  { key: 'N', label: 'С', fullName: 'Север (С)', angleDeg: 0 },
  { key: 'NE', label: 'СВ', fullName: 'Северо-Восток (СВ)', angleDeg: 45 },
  { key: 'E', label: 'В', fullName: 'Восток (В)', angleDeg: 90 },
  { key: 'SE', label: 'ЮВ', fullName: 'Юго-Восток (ЮВ)', angleDeg: 135 },
  { key: 'S', label: 'Ю', fullName: 'Юг (Ю)', angleDeg: 180 },
  { key: 'SW', label: 'ЮЗ', fullName: 'Юго-Запад (ЮЗ)', angleDeg: 225 },
  { key: 'W', label: 'З', fullName: 'Запад (З)', angleDeg: 270 },
  { key: 'NW', label: 'СЗ', fullName: 'Северо-Запад (СЗ)', angleDeg: 315 },
];
