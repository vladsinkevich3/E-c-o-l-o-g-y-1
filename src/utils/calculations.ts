import {
  ASH_COLLECTOR_DATABASE,
  CITY_CLIMATE_PRESETS,
  COMPASS_DIRECTIONS,
  DEFAULT_POLLUTANT_NORMS,
  FUEL_DATABASE,
  FURNACE_DATABASE,
  interpolateKno2,
  PollutantNormRecord,
  WindRose8,
} from '../data/referenceData';

export interface CourseworkInput {
  // Метаданные титульного листа (по ГОСТ 7.32-2017 / БНТУ)
  studentName: string;
  studentGroup: string;
  teacherName: string;
  universityName: string;
  facultyName: string;
  departmentName: string;
  cityAndYear: string;
  variantCode: string;

  // 1. Место строительства и климатические параметры (ОНД-86)
  cityPresetId: string;
  cityName: string;
  /** Коэффициент стратификации атмосферы A */
  A: number;
  /** Температура наружного воздуха наиболее жаркого месяца t_в, °C */
  tAir: number;
  /** Коэффициент рельефа местности η_р */
  etaRelief: number;
  /** Доля фоновой концентрации от ПДК_мр (по умолчанию 0.1) */
  backgroundRatio: number;
  /** Повторяемость ветров по 8 румбам P_p, % */
  windRose: WindRose8;

  // 2. Промышленный объект, топка и топливо
  facilityName: string;
  furnacePresetId: string;
  furnaceName: string;
  /** Коэффициент уноса золы f */
  fAsh: number;
  /** Коэффициент K_CO */
  Kco: number;
  /** Коэффициент избытка воздуха α */
  alphaAir: number;
  /** Потери теплоты от химической неполноты сгорания q_3, % */
  q3: number;
  /** Потери теплоты от механической неполноты сгорания q_4, % */
  q4: number;
  /** Коэффициент R для расчета CO */
  Rco: number;

  fuelPresetId: string;
  fuelName: string;
  fuelBasin: string;
  fuelMark: string;
  no2CurveGroup: 1 | 2 | 3 | 4;
  /** Влажность рабочего топлива W^p, % */
  Wp: number;
  /** Зольность рабочего топлива A^p, % */
  Ap: number;
  /** Сера в рабочем топливе S^p, % */
  Sp: number;
  /** Низшая теплота сгорания Q_н^p, МДж/кг */
  Qn: number;
  /** Теоретический объем сухих дымовых газов L_г^0, м³/кг */
  L0g: number;

  // 3. Расход топлива и режим работы
  /** Годовой расход топлива B_т, т/год */
  BtYearTons: number;
  /** Годовой фонд рабочего времени τ, ч/год */
  tauHours: number;

  // 4. Параметры выбросов и газоочистки
  ashCollectorPresetId: string;
  ashCollectorName: string;
  /** Степень очистки золоуловителя η_з (доли единицы, например 0.78 или 0.98) */
  etaZ: number;
  /** Доля оксидов серы, связываемых летучей золой в котле η'_SO2 */
  etaSO2Primary: number;
  /** Доля оксидов серы, улавливаемых в золоуловителе η''_SO2 */
  etaSO2Secondary: number;
  /** Использовать ручное значение K_NO2 вместо автоинтерполяции по рис. 6.2 */
  useManualKno2: boolean;
  /** Удельный выброс K_NO2, кг/ГДж */
  manualKno2: number;
  /** Степень снижения выбросов NO2 за счет внутритопочных мероприятий β */
  betaNo2: number;

  // 5. Параметры дымовой трубы и расчетной точки
  /** Высота дымовой трубы H, м */
  H: number;
  /** Скорость выхода дымовых газов из устья трубы w_0, м/с */
  w0: number;
  /** Температура уходящих дымовых газов t_д, °C */
  tGas: number;
  /** Координата X расчетной точки, м */
  pointX: number;
  /** Координата Y расчетной точки, м */
  pointY: number;

  // 6. Нормативы ПДК и суммации
  /** Включать ли CO в группу суммации с NO2 + SO2 (по умолчанию false — строгая группа №7: NO2 + SO2; true — расширенный вариант БНТУ) */
  includeCoInSummation: boolean;
  pollutantNorms: Record<'ash' | 'so2' | 'co' | 'no2', PollutantNormRecord>;

  // 7. Экономические параметры (Разделы 6 и 7)
  /** Константа пересчета баллов в денежные единицы γ, у.е./усл.т */
  econGamma: number;
  /** Показатель относительной опасности загрязнения атмосферы над территорией δ */
  econDelta: number;
  /** Поправка на характер рассеивания твердых частиц в атмосфере f_зола */
  econFAsh: number;
  /** Поправка на характер рассеивания газообразных примесей f_газы */
  econFGas: number;
  /** Кратность штрафа за превышение НДВ (по умолчанию 15) */
  fineMultiplier: number;
  /** Потеря давления в аппарате очистки газа P, Па */
  pressureDropPa: number;
  /** Коэффициент запаса мощности привода вентилятора k */
  fanReserveK: number;
  /** Стоимость 1 кВт·ч электроэнергии C_эл, у.е. */
  electricityCost: number;
  /** Капитальные затраты на газоочистное оборудование З_кап, у.е. */
  capitalCostCap: number;
  /** Доля амортизационных отчислений (по умолчанию 0.027 = 2.7%) */
  amortizationRate: number;
  /** Доля затрат на текущий ремонт (по умолчанию 0.0333 = 3.33%) */
  repairRate: number;
  /** Нормативный коэффициент экономической эффективности капитальных вложений k_н (по умолчанию 0.12) */
  normEfficiencyKn: number;
}

/**
 * Вариант по умолчанию: г. Хабаровск, уголь ДМ (Горловский бассейн), топка с пневмомеханическими забрасывателями
 */
export function getDefaultKhabarovskInput(): CourseworkInput {
  const city = CITY_CLIMATE_PRESETS.find((c) => c.id === 'khabarovsk')!;
  const fuel = FUEL_DATABASE.find((f) => f.id === 'gorlovsky_dm')!;
  const furnace = FURNACE_DATABASE.find((f) => f.id === 'pneumomech_fixed_grate')!;
  const collector = ASH_COLLECTOR_DATABASE.find((c) => c.id === 'dry_cyclone_078')!;

  return {
    studentName: 'Синькевич Владислав Андреевич',
    studentGroup: '11004224',
    teacherName: 'Золотарева Ирина Михайловна',
    universityName: 'Белорусский национальный технический университет',
    facultyName: 'Факультет энергетического строительства',
    departmentName: 'Кафедра «Инженерная экология»',
    cityAndYear: 'Минск 2026',
    variantCode: 'КР 11004224 07 2026 ПЗ',

    cityPresetId: city.id,
    cityName: city.city,
    A: city.A,
    tAir: city.tAir,
    etaRelief: city.etaRelief,
    backgroundRatio: 0.1,
    windRose: { ...city.windRose },

    facilityName: 'Промышленная отопительная котельная',
    furnacePresetId: furnace.id,
    furnaceName: furnace.name,
    fAsh: furnace.f,
    Kco: furnace.Kco,
    alphaAir: furnace.alpha,
    q3: furnace.q3,
    q4: furnace.q4,
    Rco: furnace.R,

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

    BtYearTons: 1540,
    tauHours: 1600,

    ashCollectorPresetId: collector.id,
    ashCollectorName: collector.name,
    etaZ: 0.78, // В задании 0.78 / 0.98 — есть быстрый переключатель
    etaSO2Primary: fuel.etaSO2Primary,
    etaSO2Secondary: collector.etaSO2Secondary,
    useManualKno2: false,
    manualKno2: 0.24,
    betaNo2: 0.0,

    H: 27,
    w0: 5.2,
    tGas: 480,
    pointX: 1210,
    pointY: 287,

    includeCoInSummation: false,
    pollutantNorms: JSON.parse(JSON.stringify(DEFAULT_POLLUTANT_NORMS)),

    econGamma: 2.4,
    econDelta: 0.4,
    econFAsh: 10.0,
    econFGas: 3.78,
    fineMultiplier: 15,
    pressureDropPa: 250,
    fanReserveK: 1.2,
    electricityCost: 0.08,
    capitalCostCap: 1700,
    amortizationRate: 0.027,
    repairRate: 0.0333,
    normEfficiencyKn: 0.12,
  };
}

/**
 * Контрольный пресет БНТУ (г. Калининград, уголь ПАРШ Донецкого бассейна, из образца 3.pdf)
 */
export function getKaliningradSampleInput(): CourseworkInput {
  const base = getDefaultKhabarovskInput();
  const city = CITY_CLIMATE_PRESETS.find((c) => c.id === 'kaliningrad')!;
  const fuel = FUEL_DATABASE.find((f) => f.id === 'donetsk_parsh')!;
  const furnace = FURNACE_DATABASE.find((f) => f.id === 'pneumomech_chain_grate_anthracite')!;
  const collector = ASH_COLLECTOR_DATABASE.find((c) => c.id === 'battery_cyclone_084')!;

  return {
    ...base,
    studentName: 'Мирончик Никита Юрьевич',
    studentGroup: '11004223',
    cityAndYear: 'Минск 2025',
    variantCode: 'КР 11004223 11 2025 ПЗ',

    cityPresetId: city.id,
    cityName: city.city,
    A: city.A,
    tAir: city.tAir,
    etaRelief: city.etaRelief,
    windRose: { ...city.windRose },

    furnacePresetId: furnace.id,
    furnaceName: furnace.name,
    fAsh: furnace.f,
    Kco: furnace.Kco,
    alphaAir: furnace.alpha,
    q3: furnace.q3,
    q4: furnace.q4,
    Rco: furnace.R,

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

    BtYearTons: 1520,
    tauHours: 1600,

    ashCollectorPresetId: collector.id,
    ashCollectorName: collector.name,
    etaZ: 0.84,
    etaSO2Primary: 0.1,
    etaSO2Secondary: 0.0,
    useManualKno2: true,
    manualKno2: 0.10,

    H: 20,
    w0: 7.0,
    tGas: 139,
    pointX: 1120,
    pointY: 220,
    includeCoInSummation: true,
  };
}

export interface PollutantAnalysisRow {
  id: 'ash' | 'so2' | 'co' | 'no2' | 'summation';
  name: string;
  shortName: string;
  hazardClass: number;
  pdkMr: number;
  pdkSs: number;
  cFon: number;
  /** Массовый выброс с очисткой M_i, г/с */
  mGs: number;
  /** Валовой выброс с очисткой M'_i, т/год */
  mTonsYear: number;
  /** Массовый выброс без очистки M_{i,в}, г/с */
  mUnpurifiedGs: number;
  /** Валовой выброс без очистки M'_{i,в}, т/год */
  mUnpurifiedTonsYear: number;
  /** Концентрация на выходе из трубы C_i, г/м³ */
  cExitGm3: number;
  /** Концентрация на выходе из трубы C_i, мг/м³ */
  cExitMgm3: number;
  /** Потребный расход воздуха L_п, м³/с */
  lAirRequiredM3s: number;
  /** Безразмерная величина R_i (при C_i в мг/м³ по Хрусталеву) */
  rDimensionlessMg: number;
  /** Безразмерная величина R_i (при C_i в г/м³ по образцу БНТУ) */
  rDimensionlessG: number;
  /** Параметр воздействия П_i = L_п * R_i (при C_i в мг/м³) */
  piImpactMg: number;
  /** Параметр воздействия П_i = L_п * R_i (при C_i в г/м³) */
  piImpactG: number;
  /** Коэффициент оседания F_i */
  sedimentationF: number;
  /** Нормативно допустимый выброс НДВ_i, г/с */
  ndvGs: number;
  /** Нормативно допустимый выброс НДВ'_i, т/год */
  ndvTonsYear: number;
  /** Превышает ли фактический выброс величину НДВ */
  exceedsNdv: boolean;
  /** Отношение M_i / НДВ_i */
  ndvRatio: number;
}

export interface KopItemRow {
  id: 'ash' | 'so2' | 'co' | 'no2';
  name: string;
  mTonsYear: number;
  pdkSs: number;
  hazardClass: number;
  alphaKop: number;
  ratioMpdk: number;
  includedInSum: boolean;
  kopValue: number;
}

export interface SzzDirectionRow {
  key: keyof WindRose8;
  label: string;
  fullName: string;
  angleDeg: number;
  /** Повторяемость ветров данного румба P_p, % */
  Pp: number;
  /** Расчетный размер СЗЗ по формуле l_p = l_0 * P_p / P_0, м */
  lpCalculated: number;
  /** Принятый размер СЗЗ с учетом норматива max(l_0, l_p), м */
  lpAccepted: number;
}

export interface EconomicRow {
  id: 'ash' | 'so2' | 'co' | 'no2';
  name: string;
  hazardClass: number;
  aggressivenessAi: number;
  taxRateNi: number;
  fDispersion: number;
  ndvTonsYear: number;

  // 6.1 Без природоохранных мероприятий (η_з = 0)
  mPossibleTons: number;
  mReducedPossibleTons: number;
  damagePossibleU: number;
  taxPossibleUn: number;
  excessPossibleTons: number;
  finePossibleUsh: number;
  totalPossibleDamage: number;

  // 6.2 С учетом природоохранных мероприятий (при заданном η_з)
  mActualTons: number;
  mReducedActualTons: number;
  damageActualU: number;
  taxActualUn: number;
  excessActualTons: number;
  fineActualUsh: number;
  totalActualDamage: number;
}

export interface PlumeCurvePoint {
  x: number;
  xRatio: number;
  s1: number;
  cx: number;
}

export interface TransverseCurvePoint {
  y: number;
  ty: number;
  s2: number;
  cy: number;
  cTotal: number;
}

export interface EtaComparisonItem {
  etaZ: number;
  label: string;
  mAshGs: number;
  mAshTonsYear: number;
  sedimentationF: number;
  ndvAshGs: number;
  ndvAshTonsYear: number;
  exceedsNdvAsh: boolean;
  kopTotal: number;
  kopCategory: string;
  szzBaseL0: number;
  preventedDamageTotal: number;
  netEconomicEfficiencyEx: number;
}

export interface CourseworkCalculationResult {
  input: CourseworkInput;

  // Раздел 3: Выбросы загрязняющих веществ при сжигании топлива
  section3: {
    /** Секундный расход топлива B_с, г/с */
    BsGs: number;
    /** Секундный расход топлива B_с, кг/с */
    BsKgs: number;
    /** Часовой расход топлива B_ч, кг/ч */
    BhKgh: number;
    /** Выброс золы с учетом золоуловителя M_тв, г/с */
    mAshGs: number;
    /** Выброс золы с учетом золоуловителя M'_тв, т/год */
    mAshTonsYear: number;
    /** Выброс золы без золоуловителя (η_з = 0) M_{тв,0}, г/с */
    mAshUnpurifiedGs: number;
    /** Выброс золы без золоуловителя (η_з = 0) M'_{тв,0}, т/год */
    mAshUnpurifiedTonsYear: number;
    /** Выброс диоксида серы M_SO2, г/с */
    mSo2Gs: number;
    /** Выброс диоксида серы M'_SO2, т/год */
    mSo2TonsYear: number;
    /** Выход оксида углерода C_CO, кг/т (или г/кг) */
    cCoKgTon: number;
    /** Выброс оксида углерода M_CO, г/с */
    mCoGs: number;
    /** Выброс оксида углерода M'_CO, т/год */
    mCoTonsYear: number;
    /** Тепловая мощность топки Q_p, кВт */
    QpKw: number;
    /** Тепловая мощность топки Q_p, МВт */
    QpMw: number;
    /** Автоинтерполированный K_NO2 по рис. 6.2, кг/ГДж */
    interpolatedKno2: number;
    /** Принятый в расчете K_NO2, кг/ГДж */
    effectiveKno2: number;
    /** Выброс диоксида азота M_NO2, г/с */
    mNo2Gs: number;
    /** Выброс диоксида азота M'_NO2, т/год */
    mNo2TonsYear: number;
    /** Суммарный выброс всех ЗВ с очисткой, г/с */
    totalMGs: number;
    /** Суммарный годовой выброс всех ЗВ с очисткой, т/год */
    totalMTonsYear: number;
  };

  // Раздел 4: Анализ выбросов, группа суммации, доминирующее ЗВ и НДВ
  section4: {
    /** Абсолютная температура дымовых газов T_д, К */
    TgasK: number;
    /** Абсолютная температура нормальных условий T_0 = 293 К */
    T0K: number;
    /** Объемный расход дымовых газов L_д (V_1), м³/с */
    LdM3s: number;
    /** Приведенная концентрация группы суммации (к NO2) C_п, г/м³ */
    cSummationGm3: number;
    /** Приведенная концентрация группы суммации (к NO2) C_п, мг/м³ */
    cSummationMgm3: number;
    /** Приведенный валовой выброс группы суммации (к NO2) M_п, г/с */
    mSummationGs: number;
    /** Приведенный годовой выброс группы суммации (к NO2) M'_п, т/год */
    mSummationTonsYear: number;
    /** Строгая группа суммации №7 (только NO2 + SO2): C_п (мг/м³) и M_п (г/с) */
    strictGroup7: {
      cSummationGm3: number;
      cSummationMgm3: number;
      mSummationGs: number;
      mSummationTonsYear: number;
    };
    /** Расширенная группа суммации (NO2 + SO2 + CO): C_п (мг/м³) и M_п (г/с) */
    extendedGroupWithCo: {
      cSummationGm3: number;
      cSummationMgm3: number;
      mSummationGs: number;
      mSummationTonsYear: number;
    };
    /** Диаметр устья дымовой трубы D, м */
    D: number;
    /** Разность температур Δt = t_д - t_в, °C */
    deltaT: number;
    /** Параметр f (ОНД-86), м/(с²·°C) */
    fOnd: number;
    /** Параметр v_м (ОНД-86), м/с */
    vM: number;
    /** Безразмерный коэффициент m (ОНД-86) */
    mCoeff: number;
    /** Безразмерный коэффициент n (ОНД-86) */
    nCoeff: number;
    /** Коэффициент оседания для твердых частиц F_зола (2.0 при η>=0.9; 2.5 при 0.75<=η<0.9; 3.0 при η<0.75) */
    sedimentationFAsh: number;
    /** Таблица параметров анализа по всем веществам и группе суммации */
    pollutants: PollutantAnalysisRow[];
    /** Доминирующее вещество (или группа суммации) с максимальным параметром П_i */
    dominantPollutant: PollutantAnalysisRow;
    /** Доминирующее индивидуальное вещество (без учета группы суммации) */
    dominantSinglePollutant: PollutantAnalysisRow;
  };

  // Раздел 5: Влияние объекта на ОС (КОП, СЗЗ, рассеивание ОНД-86 в точке X, Y)
  section5: {
    kopRows: KopItemRow[];
    /** Суммарный коэффициент опасности предприятия КОП */
    kopTotal: number;
    /** Категория опасности предприятия (I, II, III, IV) */
    kopCategory: 'I' | 'II' | 'III' | 'IV';
    /** Нормативный размер санитарно-защитной зоны l_0, м */
    szzBaseL0: number;
    /** Средняя повторяемость ветров одного румба P_0 = 12.5% */
    P0: number;
    /** Таблица размеров СЗЗ по 8 румбам */
    szzDirections: SzzDirectionRow[];
    /** Опасная скорость ветра u_м (ω), м/с */
    uM: number;
    /** Безразмерный коэффициент d */
    dCoeff: number;
    /** Расстояние X_м до точки максимальной концентрации доминирующего ЗВ, м */
    Xm: number;
    /** Максимальная приземная концентрация доминирующего ЗВ C_м, мг/м³ */
    Cm: number;
    /** Относительное расстояние X / X_м */
    xRatio: number;
    /** Коэффициент S_1 изменения концентрации по оси факела */
    S1: number;
    /** Приземная концентрация на оси факела на расстоянии X: C_x = S_1 * C_м, мг/м³ */
    Cx: number;
    /** Вспомогательный параметр t_y для расчета S_2 */
    ty: number;
    /** Коэффициент S_2 изменения концентрации перпендикулярно оси факела */
    S2: number;
    /** Концентрация в расчетной точке (X, Y) без фона: C_y = S_2 * C_x, мг/м³ */
    Cy: number;
    /** Фоновая концентрация доминирующего вещества C_ф, мг/м³ */
    cFonDominant: number;
    /** Действующая концентрация в точке (X, Y) с учетом фона: C_действ = C_y + C_ф, мг/м³ */
    cEffectivePoint: number;
    /** ПДК_мр доминирующего вещества, мг/м³ */
    pdkDominant: number;
    /** Соблюдается ли условие C_действ <= ПДК_мр в точке (X, Y) */
    isPointCompliant: boolean;
    /** Соблюдается ли условие C_м + C_ф <= ПДК_мр в максимуме */
    isMaxCompliant: boolean;
    /** Точки кривой C_x(x) вдоль оси факела */
    axialCurve: PlumeCurvePoint[];
    /** Точки кривой C_y(y) в поперечном сечении на расстоянии X */
    transverseCurve: TransverseCurvePoint[];
  };

  // Раздел 6: Экономический ущерб от загрязнения атмосферы
  section6: {
    rows: EconomicRow[];
    /** Суммарный возможный ущерб без очистки ∑У_в, у.е. */
    sumDamagePossibleU: number;
    /** Суммарный экологический налог без очистки ∑У_н,в, у.е. */
    sumTaxPossibleUn: number;
    /** Суммарные штрафы за превышение НДВ без очистки ∑У_ш,в, у.е. */
    sumFinePossibleUsh: number;
    /** Полный возможный экономический ущерб ∑У_в,полн, у.е. */
    totalPossibleDamageFull: number;

    /** Суммарный фактический ущерб с очисткой ∑У_ф, у.е. */
    sumDamageActualU: number;
    /** Суммарный экологический налог с очисткой ∑У_н,ф, у.е. */
    sumTaxActualUn: number;
    /** Суммарные штрафы за превышение НДВ с очисткой ∑У_ш,ф, у.е. */
    sumFineActualUsh: number;
    /** Полный фактический экономический ущерб ∑У_ф,полн, у.е. */
    totalActualDamageFull: number;

    /** Предотвращенный экологический ущерб У_пред = ∑У_в,полн - ∑У_ф,полн, у.е. */
    preventedDamageTotal: number;
    /** Предотвращенный прямой ущерб (без учета налогов и штрафов) ΔУ = ∑У_в - ∑У_ф, у.е. */
    preventedDirectDamage: number;
  };

  // Раздел 7: Экономический эффект от природоохранных мероприятий
  section7: {
    /** Установленная мощность на собственные нужды аппарата очистки N_у, кВт */
    installedPowerNuKw: number;
    /** Годовое потребление электроэнергии газоочисткой N_г, кВт·ч/год */
    annualEnergyNgKwh: number;
    /** Затраты на электроэнергию З_э, у.е./год */
    energyCostZe: number;
    /** Капитальные затраты на золоуловитель З_кап, у.е. */
    capitalCostZkap: number;
    /** Амортизационные отчисления З_а, у.е./год */
    amortizationCostZa: number;
    /** Затраты на текущий ремонт З_р, у.е./год */
    repairCostZr: number;
    /** Суммарные текущие затраты З_тек = З_э + З_а + З_р, у.е./год */
    totalCurrentCostsZtek: number;
    /** Общий экономический эффект Э_о = У_пред - З_тек, у.е./год */
    overallEconomicEffectEo: number;
    /** Чистая экономическая эффективность Э_х = Э_о - З_кап * k_н, у.е./год */
    netEconomicEfficiencyEx: number;
    /** Экономически целесообразно ли мероприятие (Э_х > 0) */
    isEconomicallyEffective: boolean;
  };

  // Сравнительный анализ при разных КПД золоуловителя (η_з = 0.78 vs η_з = 0.98)
  etaComparison: {
    eta078: EtaComparisonItem;
    eta098: EtaComparisonItem;
    current: EtaComparisonItem;
  };
}

/**
 * Вспомогательная функция расчета для одного набора входных параметров (без рекурсивного сравнения η_з)
 */
function calculateCore(input: CourseworkInput): Omit<CourseworkCalculationResult, 'etaComparison'> {
  // --- РАЗДЕЛ 3: ВЫБРОСЫ ЗВ ---
  const BtYearTons = Math.max(0.001, input.BtYearTons);
  const tauHours = Math.max(1, input.tauHours);

  // B_с = (B_т * 10^6) / (τ * 3600), г/с
  const BsGs = (BtYearTons * 1e6) / (tauHours * 3600);
  const BsKgs = BsGs / 1000;
  const BhKgh = (BtYearTons * 1000) / tauHours;

  // Коэффициент перевода из г/с в т/год: τ * 3600 / 10^6
  const gsToTonsYearFactor = (tauHours * 3600) / 1e6;

  // 3.1 Зола (твердые частицы): M_тв = B_с * A^p * f * (1 - η_з)
  const mAshUnpurifiedGs = BsGs * input.Ap * input.fAsh;
  const mAshUnpurifiedTonsYear = mAshUnpurifiedGs * gsToTonsYearFactor;

  const mAshGs = mAshUnpurifiedGs * (1 - input.etaZ);
  const mAshTonsYear = mAshGs * gsToTonsYearFactor;

  // 3.2 Диоксид серы (SO2): M_SO2 = 0.02 * B_с * S^p * (1 - η'_SO2) * (1 - η''_SO2)
  const mSo2UnpurifiedGs = 0.02 * BsGs * input.Sp * (1 - input.etaSO2Primary);
  const mSo2UnpurifiedTonsYear = mSo2UnpurifiedGs * gsToTonsYearFactor;

  const mSo2Gs = mSo2UnpurifiedGs * (1 - input.etaSO2Secondary);
  const mSo2TonsYear = mSo2Gs * gsToTonsYearFactor;

  // 3.3 Оксид углерода (CO): C_CO = q_3 * R * Q_н; M_CO = 0.001 * B_с * C_CO * (1 - q_4 / 100)
  const cCoKgTon = input.q3 * input.Rco * input.Qn;
  const mCoGs = 0.001 * BsGs * cCoKgTon * (1 - input.q4 / 100);
  const mCoTonsYear = mCoGs * gsToTonsYearFactor;

  // 3.4 Диоксид азота (NO2): Q_p = (Q_н * 10^3 * B_т * 10^3) / (3600 * τ) = Q_н * B_с (кВт)
  const QpKw = (input.Qn * 1e3 * BtYearTons * 1e3) / (3600 * tauHours);
  const QpMw = QpKw / 1000;
  const interpolatedKno2 = interpolateKno2(QpKw, input.no2CurveGroup);
  const effectiveKno2 = input.useManualKno2 ? input.manualKno2 : interpolatedKno2;

  const mNo2Gs = 0.001 * BsGs * input.Qn * effectiveKno2 * (1 - input.betaNo2);
  const mNo2TonsYear = mNo2Gs * gsToTonsYearFactor;

  const totalMGs = mAshGs + mSo2Gs + mCoGs + mNo2Gs;
  const totalMTonsYear = mAshTonsYear + mSo2TonsYear + mCoTonsYear + mNo2TonsYear;

  // --- РАЗДЕЛ 4: АНАЛИЗ ВЫБРОСОВ, СУММАЦИЯ, ДОМИНИРУЮЩЕЕ ЗВ, НДВ ---
  const TgasK = input.tGas + 273;
  const T0K = 273 + 20; // 293 К

  // Объемный расход дымовых газов L_д (м³/с):
  // L_д = α * L_0^г * (T_д / 293) * B_с * 10^-3
  const LdM3s = Math.max(0.01, input.alphaAir * input.L0g * (TgasK / T0K) * BsKgs);

  const norms = input.pollutantNorms;

  // Концентрации C_i = M_i / L_д (г/м³) и мг/м³
  const cAshGm3 = mAshGs / LdM3s;
  const cSo2Gm3 = mSo2Gs / LdM3s;
  const cCoGm3 = mCoGs / LdM3s;
  const cNo2Gm3 = mNo2Gs / LdM3s;

  // Строгая группа суммации №7 (NO2 + SO2), приведенная к наиболее токсичному NO2
  const strictCSumGm3 =
    cNo2Gm3 + cSo2Gm3 * (norms.no2.pdkMr / norms.so2.pdkMr);
  const strictMSumGs =
    mNo2Gs + mSo2Gs * (norms.no2.pdkMr / norms.so2.pdkMr);

  // Расширенная группа суммации (NO2 + SO2 + CO) по образцу БНТУ (3.pdf)
  const extCSumGm3 =
    strictCSumGm3 + cCoGm3 * (norms.no2.pdkMr / norms.co.pdkMr);
  const extMSumGs =
    strictMSumGs + mCoGs * (norms.no2.pdkMr / norms.co.pdkMr);

  const cSummationGm3 = input.includeCoInSummation ? extCSumGm3 : strictCSumGm3;
  const cSummationMgm3 = cSummationGm3 * 1000;
  const mSummationGs = input.includeCoInSummation ? extMSumGs : strictMSumGs;
  const mSummationTonsYear = mSummationGs * gsToTonsYearFactor;

  // Диаметр устья дымовой трубы D = sqrt(4 * L_д / (π * w_0))
  const w0Safe = Math.max(0.1, input.w0);
  const Hsafe = Math.max(1, input.H);
  const D = Math.sqrt((4 * LdM3s) / (Math.PI * w0Safe));

  // Параметры ОНД-86 для расчета НДВ и рассеивания
  const deltaT = Math.max(1, input.tGas - input.tAir);
  const fOnd = (1000 * w0Safe * w0Safe * D) / (Hsafe * Hsafe * deltaT);
  const vM = 0.65 * Math.cbrt((LdM3s * deltaT) / Hsafe);

  // Коэффициент m (Хрусталев Б.М., с. 500; ОНД-86)
  const mCoeff =
    fOnd < 100
      ? 1 / (0.67 + 0.1 * Math.sqrt(fOnd) + 0.34 * Math.cbrt(fOnd))
      : 1.47 / Math.cbrt(fOnd);

  // Коэффициент n (Хрусталев Б.М., с. 500; ОНД-86)
  let nCoeff = 1.0;
  if (vM >= 2.0) {
    nCoeff = 1.0;
  } else if (vM >= 0.5) {
    nCoeff = 0.532 * vM * vM - 2.13 * vM + 3.13;
  } else {
    nCoeff = 4.4 * vM;
  }

  // Коэффициент оседания F для золы по ОНД-86 (Хрусталев Б.М., с. 500):
  // η_з >= 0.90 -> F = 2.0; 0.75 <= η_з < 0.90 -> F = 2.5; η_з < 0.75 -> F = 3.0
  let sedimentationFAsh = 2.0;
  if (input.etaZ >= 0.9) {
    sedimentationFAsh = 2.0;
  } else if (input.etaZ >= 0.75) {
    sedimentationFAsh = 2.5;
  } else {
    sedimentationFAsh = 3.0;
  }

  const buildPollutantRow = (
    id: 'ash' | 'so2' | 'co' | 'no2' | 'summation',
    name: string,
    shortName: string,
    hazardClass: number,
    pdkMr: number,
    pdkSs: number,
    mGs: number,
    mTonsYear: number,
    mUnpurifiedGs: number,
    mUnpurifiedTonsYear: number,
    sedimentationF: number
  ): PollutantAnalysisRow => {
    const cFon = input.backgroundRatio * pdkMr;
    const cExitGm3 = mGs / LdM3s;
    const cExitMgm3 = cExitGm3 * 1000;
    const lAirRequiredM3s = (1000 * mGs) / pdkMr;
    const geomFactor = D / (Hsafe + D);
    const rDimensionlessMg = geomFactor * (cExitMgm3 / pdkMr);
    const rDimensionlessG = geomFactor * (cExitGm3 / pdkMr);
    const piImpactMg = lAirRequiredM3s * rDimensionlessMg;
    const piImpactG = lAirRequiredM3s * rDimensionlessG;

    // Формула (6.64) Хрусталева для НДВ (г/с):
    // НДВ_i = ((ПДК_i - C_ф,i) * H^2 * (L_д * Δt)^(1/3)) / (A * F_i * m * n * η_р)
    const ndvGs =
      ((pdkMr - cFon) * Hsafe * Hsafe * Math.cbrt(LdM3s * deltaT)) /
      (input.A * sedimentationF * mCoeff * nCoeff * input.etaRelief);
    const ndvTonsYear = ndvGs * gsToTonsYearFactor;

    return {
      id,
      name,
      shortName,
      hazardClass,
      pdkMr,
      pdkSs,
      cFon,
      mGs,
      mTonsYear,
      mUnpurifiedGs,
      mUnpurifiedTonsYear,
      cExitGm3,
      cExitMgm3,
      lAirRequiredM3s,
      rDimensionlessMg,
      rDimensionlessG,
      piImpactMg,
      piImpactG,
      sedimentationF,
      ndvGs,
      ndvTonsYear,
      exceedsNdv: mGs > ndvGs,
      ndvRatio: ndvGs > 0 ? mGs / ndvGs : 0,
    };
  };

  const rowAsh = buildPollutantRow(
    'ash',
    norms.ash.name,
    norms.ash.shortName,
    norms.ash.hazardClass,
    norms.ash.pdkMr,
    norms.ash.pdkSs,
    mAshGs,
    mAshTonsYear,
    mAshUnpurifiedGs,
    mAshUnpurifiedTonsYear,
    sedimentationFAsh
  );
  const rowSo2 = buildPollutantRow(
    'so2',
    norms.so2.name,
    norms.so2.shortName,
    norms.so2.hazardClass,
    norms.so2.pdkMr,
    norms.so2.pdkSs,
    mSo2Gs,
    mSo2TonsYear,
    mSo2UnpurifiedGs,
    mSo2UnpurifiedTonsYear,
    1.0
  );
  const rowCo = buildPollutantRow(
    'co',
    norms.co.name,
    norms.co.shortName,
    norms.co.hazardClass,
    norms.co.pdkMr,
    norms.co.pdkSs,
    mCoGs,
    mCoTonsYear,
    mCoGs,
    mCoTonsYear,
    1.0
  );
  const rowNo2 = buildPollutantRow(
    'no2',
    norms.no2.name,
    norms.no2.shortName,
    norms.no2.hazardClass,
    norms.no2.pdkMr,
    norms.no2.pdkSs,
    mNo2Gs,
    mNo2TonsYear,
    mNo2Gs,
    mNo2TonsYear,
    1.0
  );

  const summationLabel = input.includeCoInSummation
    ? 'Группа суммации (NO₂ + SO₂ + CO, привед. к NO₂)'
    : 'Группа суммации №7 (NO₂ + SO₂, привед. к NO₂)';

  const rowSummation = buildPollutantRow(
    'summation',
    summationLabel,
    input.includeCoInSummation ? 'Суммация (NO₂+SO₂+CO)' : 'Суммация (NO₂+SO₂)',
    norms.no2.hazardClass,
    norms.no2.pdkMr,
    norms.no2.pdkSs,
    mSummationGs,
    mSummationTonsYear,
    mSummationGs,
    mSummationTonsYear,
    1.0
  );

  const singlePollutants = [rowAsh, rowSo2, rowCo, rowNo2];
  const pollutants = [...singlePollutants, rowSummation];

  const dominantSinglePollutant = [...singlePollutants].sort(
    (a, b) => b.piImpactG - a.piImpactG
  )[0];

  const dominantPollutant = [...pollutants].sort(
    (a, b) => b.piImpactG - a.piImpactG
  )[0];

  // --- РАЗДЕЛ 5: КОП, СЗЗ И КОНЦЕНТРАЦИЯ В ТОЧКЕ (X, Y) ---
  const kopRows: KopItemRow[] = singlePollutants.map((p) => {
    const norm = norms[p.id as 'ash' | 'so2' | 'co' | 'no2'];
    const ratioMpdk = p.mTonsYear / p.pdkSs;
    // Согласно Хрусталеву (стр. 500), при M'_i / ПДК_i < 1 слагаемое не учитывается (принимается равным 0)
    const includedInSum = ratioMpdk >= 1.0;
    const kopValue = includedInSum ? Math.pow(ratioMpdk, norm.alphaKop) : 0;
    return {
      id: p.id as 'ash' | 'so2' | 'co' | 'no2',
      name: p.name,
      mTonsYear: p.mTonsYear,
      pdkSs: p.pdkSs,
      hazardClass: norm.hazardClass,
      alphaKop: norm.alphaKop,
      ratioMpdk,
      includedInSum,
      kopValue,
    };
  });

  const kopTotal = kopRows.reduce((acc, r) => acc + r.kopValue, 0);

  let kopCategory: 'I' | 'II' | 'III' | 'IV' = 'IV';
  let szzBaseL0 = 100;
  if (kopTotal > 1e6) {
    kopCategory = 'I';
    szzBaseL0 = 1000;
  } else if (kopTotal > 1e4) {
    kopCategory = 'II';
    szzBaseL0 = 500;
  } else if (kopTotal >= 1e3) {
    kopCategory = 'III';
    szzBaseL0 = 300;
  } else {
    kopCategory = 'IV';
    szzBaseL0 = 100;
  }

  const P0 = 12.5;
  const szzDirections: SzzDirectionRow[] = COMPASS_DIRECTIONS.map((dir) => {
    const Pp = input.windRose[dir.key];
    const lpCalculated = (szzBaseL0 * Pp) / P0;
    const lpAccepted = Math.max(szzBaseL0, lpCalculated);
    return {
      key: dir.key,
      label: dir.label,
      fullName: dir.fullName,
      angleDeg: dir.angleDeg,
      Pp,
      lpCalculated,
      lpAccepted,
    };
  });

  // 5.3 Расчет концентрации доминирующего вещества в точке (X, Y) по ОНД-86
  // Опасная скорость ветра u_м (ω)
  let uM = 0.5;
  if (vM <= 0.5) {
    uM = 0.5;
  } else if (vM <= 2.0) {
    uM = vM;
  } else {
    uM = vM * (1 + 0.12 * Math.sqrt(fOnd));
  }

  // Безразмерный коэффициент d
  let dCoeff = 1.0;
  if (vM <= 0.5) {
    dCoeff = 2.48 * (1 + 0.28 * Math.cbrt(fOnd));
  } else if (vM <= 2.0) {
    dCoeff = 4.95 * (1 + 0.28 * Math.cbrt(fOnd));
  } else {
    dCoeff = 7.0 * Math.sqrt(vM) * (1 + 0.28 * Math.cbrt(fOnd));
  }

  // Расстояние X_м до точки максимальной концентрации: X_м = ((5 - F) / 4) * d * H
  const Fdom = dominantPollutant.sedimentationF;
  const Xm = ((5 - Fdom) / 4) * dCoeff * Hsafe;

  // Максимальная приземная концентрация C_м:
  // C_м = (A * M * F * m * n * η_р) / (H^2 * (L_д * Δt)^(1/3))
  const Cm =
    (input.A *
      dominantPollutant.mGs *
      Fdom *
      mCoeff *
      nCoeff *
      input.etaRelief) /
    (Hsafe * Hsafe * Math.cbrt(LdM3s * deltaT));

  const calcS1 = (xDist: number): number => {
    const ratio = xDist / Math.max(1, Xm);
    if (ratio <= 0) return 0;
    if (ratio <= 1) {
      return 3 * Math.pow(ratio, 4) - 8 * Math.pow(ratio, 3) + 6 * Math.pow(ratio, 2);
    }
    if (ratio <= 8) {
      return 1.13 / (0.13 * ratio * ratio + 1);
    }
    if (Fdom <= 1.5) {
      return ratio / (3.58 * ratio * ratio - 35.2 * ratio + 120);
    }
    return 1 / (0.1 * Math.pow(ratio, 3) + 2.47 * ratio * ratio - 17.8 * ratio + 50);
  };

  const xRatio = input.pointX / Math.max(1, Xm);
  const S1 = calcS1(input.pointX);
  const Cx = S1 * Cm;

  const calcTyAndS2 = (xDist: number, yDist: number): { ty: number; s2: number } => {
    const xSafe = Math.max(1, xDist);
    const uFactor = uM <= 5 ? uM : 5.0;
    const tyVal = (uFactor * yDist * yDist) / (xSafe * xSafe);
    const denom =
      1 +
      5 * tyVal +
      12.8 * Math.pow(tyVal, 2) +
      17 * Math.pow(tyVal, 3) +
      45.1 * Math.pow(tyVal, 4);
    const s2Val = 1 / (denom * denom);
    return { ty: tyVal, s2: s2Val };
  };

  const { ty, s2: S2 } = calcTyAndS2(input.pointX, input.pointY);
  const Cy = S2 * Cx;
  const cFonDominant = dominantPollutant.cFon;
  const cEffectivePoint = Cy + cFonDominant;
  const pdkDominant = dominantPollutant.pdkMr;
  const isPointCompliant = cEffectivePoint <= pdkDominant;
  const isMaxCompliant = Cm + cFonDominant <= pdkDominant;

  // Генерация данных для графиков C_x(x) и C_y(y)
  const maxXChart = Math.max(2500, Math.ceil((Math.max(Xm * 3, input.pointX * 1.4)) / 100) * 100);
  const axialCurve: PlumeCurvePoint[] = [];
  const stepsX = 80;
  for (let i = 0; i <= stepsX; i++) {
    const xVal = (maxXChart * i) / stepsX;
    const s1Val = calcS1(xVal);
    axialCurve.push({
      x: Math.round(xVal),
      xRatio: xVal / Math.max(1, Xm),
      s1: s1Val,
      cx: s1Val * Cm,
    });
  }

  const maxYChart = Math.max(600, Math.ceil((Math.max(300, Math.abs(input.pointY) * 1.6)) / 50) * 50);
  const transverseCurve: TransverseCurvePoint[] = [];
  const stepsY = 60;
  for (let i = -stepsY / 2; i <= stepsY / 2; i++) {
    const yVal = (maxYChart * i) / (stepsY / 2);
    const { ty: tyPoint, s2: s2Point } = calcTyAndS2(input.pointX, yVal);
    const cyPoint = s2Point * Cx;
    transverseCurve.push({
      y: Math.round(yVal),
      ty: tyPoint,
      s2: s2Point,
      cy: cyPoint,
      cTotal: cyPoint + cFonDominant,
    });
  }

  // --- РАЗДЕЛ 6: ЭКОНОМИЧЕСКИЙ УЩЕРБ ---
  const econRows: EconomicRow[] = singlePollutants.map((p) => {
    const norm = norms[p.id as 'ash' | 'so2' | 'co' | 'no2'];
    const fDispersion = p.id === 'ash' ? input.econFAsh : input.econFGas;

    // 6.1 Без природоохранных мероприятий (η_з = 0)
    const mPossibleTons = p.mUnpurifiedTonsYear;
    const mReducedPossibleTons = mPossibleTons * norm.aggressivenessAi;
    const damagePossibleU =
      input.econGamma * input.econDelta * fDispersion * mReducedPossibleTons;
    const taxPossibleUn = mPossibleTons * norm.taxRateNi;
    const excessPossibleTons = Math.max(0, mPossibleTons - p.ndvTonsYear);
    const finePossibleUsh =
      excessPossibleTons * input.fineMultiplier * norm.taxRateNi;
    const totalPossibleDamage =
      damagePossibleU + taxPossibleUn + finePossibleUsh;

    // 6.2 С учетом природоохранных мероприятий (при заданном η_з)
    const mActualTons = p.mTonsYear;
    const mReducedActualTons = mActualTons * norm.aggressivenessAi;
    const damageActualU =
      input.econGamma * input.econDelta * fDispersion * mReducedActualTons;
    const taxActualUn = mActualTons * norm.taxRateNi;
    const excessActualTons = Math.max(0, mActualTons - p.ndvTonsYear);
    const fineActualUsh =
      excessActualTons * input.fineMultiplier * norm.taxRateNi;
    const totalActualDamage = damageActualU + taxActualUn + fineActualUsh;

    return {
      id: p.id as 'ash' | 'so2' | 'co' | 'no2',
      name: p.name,
      hazardClass: norm.hazardClass,
      aggressivenessAi: norm.aggressivenessAi,
      taxRateNi: norm.taxRateNi,
      fDispersion,
      ndvTonsYear: p.ndvTonsYear,
      mPossibleTons,
      mReducedPossibleTons,
      damagePossibleU,
      taxPossibleUn,
      excessPossibleTons,
      finePossibleUsh,
      totalPossibleDamage,
      mActualTons,
      mReducedActualTons,
      damageActualU,
      taxActualUn,
      excessActualTons,
      fineActualUsh,
      totalActualDamage,
    };
  });

  const sumDamagePossibleU = econRows.reduce((s, r) => s + r.damagePossibleU, 0);
  const sumTaxPossibleUn = econRows.reduce((s, r) => s + r.taxPossibleUn, 0);
  const sumFinePossibleUsh = econRows.reduce((s, r) => s + r.finePossibleUsh, 0);
  const totalPossibleDamageFull =
    sumDamagePossibleU + sumTaxPossibleUn + sumFinePossibleUsh;

  const sumDamageActualU = econRows.reduce((s, r) => s + r.damageActualU, 0);
  const sumTaxActualUn = econRows.reduce((s, r) => s + r.taxActualUn, 0);
  const sumFineActualUsh = econRows.reduce((s, r) => s + r.fineActualUsh, 0);
  const totalActualDamageFull =
    sumDamageActualU + sumTaxActualUn + sumFineActualUsh;

  const preventedDamageTotal = totalPossibleDamageFull - totalActualDamageFull;
  const preventedDirectDamage = sumDamagePossibleU - sumDamageActualU;

  // --- РАЗДЕЛ 7: ЭКОНОМИЧЕСКИЙ ЭФФЕКТ ОТ ПРИРОДООХРАННЫХ МЕРОПРИЯТИЙ ---
  // Установленная мощность на собственные нужды аппарата очистки: N_у = (L_д * P * k) / 1000, кВт
  const installedPowerNuKw =
    (LdM3s * input.pressureDropPa * input.fanReserveK) / 1000;
  // Годовое потребление электроэнергии: N_г = N_у * τ, кВт·ч/год
  const annualEnergyNgKwh = installedPowerNuKw * tauHours;
  // Затраты на электроэнергию: З_э = N_г * C_эл
  const energyCostZe = annualEnergyNgKwh * input.electricityCost;
  const capitalCostZkap = input.capitalCostCap;
  const amortizationCostZa = input.amortizationRate * capitalCostZkap;
  const repairCostZr = input.repairRate * capitalCostZkap;
  const totalCurrentCostsZtek = energyCostZe + amortizationCostZa + repairCostZr;

  const overallEconomicEffectEo = preventedDamageTotal - totalCurrentCostsZtek;
  const netEconomicEfficiencyEx =
    overallEconomicEffectEo - capitalCostZkap * input.normEfficiencyKn;

  return {
    input,
    section3: {
      BsGs,
      BsKgs,
      BhKgh,
      mAshGs,
      mAshTonsYear,
      mAshUnpurifiedGs,
      mAshUnpurifiedTonsYear,
      mSo2Gs,
      mSo2TonsYear,
      cCoKgTon,
      mCoGs,
      mCoTonsYear,
      QpKw,
      QpMw,
      interpolatedKno2,
      effectiveKno2,
      mNo2Gs,
      mNo2TonsYear,
      totalMGs,
      totalMTonsYear,
    },
    section4: {
      TgasK,
      T0K,
      LdM3s,
      cSummationGm3,
      cSummationMgm3,
      mSummationGs,
      mSummationTonsYear,
      strictGroup7: {
        cSummationGm3: strictCSumGm3,
        cSummationMgm3: strictCSumGm3 * 1000,
        mSummationGs: strictMSumGs,
        mSummationTonsYear: strictMSumGs * gsToTonsYearFactor,
      },
      extendedGroupWithCo: {
        cSummationGm3: extCSumGm3,
        cSummationMgm3: extCSumGm3 * 1000,
        mSummationGs: extMSumGs,
        mSummationTonsYear: extMSumGs * gsToTonsYearFactor,
      },
      D,
      deltaT,
      fOnd,
      vM,
      mCoeff,
      nCoeff,
      sedimentationFAsh,
      pollutants,
      dominantPollutant,
      dominantSinglePollutant,
    },
    section5: {
      kopRows,
      kopTotal,
      kopCategory,
      szzBaseL0,
      P0,
      szzDirections,
      uM,
      dCoeff,
      Xm,
      Cm,
      xRatio,
      S1,
      Cx,
      ty,
      S2,
      Cy,
      cFonDominant,
      cEffectivePoint,
      pdkDominant,
      isPointCompliant,
      isMaxCompliant,
      axialCurve,
      transverseCurve,
    },
    section6: {
      rows: econRows,
      sumDamagePossibleU,
      sumTaxPossibleUn,
      sumFinePossibleUsh,
      totalPossibleDamageFull,
      sumDamageActualU,
      sumTaxActualUn,
      sumFineActualUsh,
      totalActualDamageFull,
      preventedDamageTotal,
      preventedDirectDamage,
    },
    section7: {
      installedPowerNuKw,
      annualEnergyNgKwh,
      energyCostZe,
      capitalCostZkap,
      amortizationCostZa,
      repairCostZr,
      totalCurrentCostsZtek,
      overallEconomicEffectEo,
      netEconomicEfficiencyEx,
      isEconomicallyEffective: netEconomicEfficiencyEx > 0,
    },
  };
}

function extractEtaSummary(
  res: Omit<CourseworkCalculationResult, 'etaComparison'>,
  label: string
): EtaComparisonItem {
  const ashRow = res.section4.pollutants.find((p) => p.id === 'ash')!;
  return {
    etaZ: res.input.etaZ,
    label,
    mAshGs: res.section3.mAshGs,
    mAshTonsYear: res.section3.mAshTonsYear,
    sedimentationF: res.section4.sedimentationFAsh,
    ndvAshGs: ashRow.ndvGs,
    ndvAshTonsYear: ashRow.ndvTonsYear,
    exceedsNdvAsh: ashRow.exceedsNdv,
    kopTotal: res.section5.kopTotal,
    kopCategory: res.section5.kopCategory,
    szzBaseL0: res.section5.szzBaseL0,
    preventedDamageTotal: res.section6.preventedDamageTotal,
    netEconomicEfficiencyEx: res.section7.netEconomicEfficiencyEx,
  };
}

/**
 * Полный расчет курсовой работы (Разделы 1–7) + сравнение вариантов очистки η_з = 0.78 и η_з = 0.98
 */
export function calculateCoursework(
  input: CourseworkInput
): CourseworkCalculationResult {
  const core = calculateCore(input);
  const core078 = calculateCore({ ...input, etaZ: 0.78 });
  const core098 = calculateCore({ ...input, etaZ: 0.98 });

  return {
    ...core,
    etaComparison: {
      eta078: extractEtaSummary(core078, 'Сухой циклон (η_з = 0,78)'),
      eta098: extractEtaSummary(core098, 'Высокоэффективный циклон (η_з = 0,98)'),
      current: extractEtaSummary(
        core,
        `Текущий вариант (η_з = ${input.etaZ.toFixed(2).replace('.', ',')})`
      ),
    },
  };
}

/**
 * Форматирование чисел в соответствии с русской инженерной нотацией (запятая как десятичный разделитель)
 */
export function fmtNum(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '0';
  return value.toFixed(decimals).replace('.', ',');
}
