import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateCoursework,
  getDefaultKhabarovskInput,
  getKaliningradSampleInput,
} from './calculations';

test('Раздел 3: Расчет выбросов для г. Хабаровск, уголь ДМ (эталон 18.11.2026.pdf)', () => {
  const input = getDefaultKhabarovskInput();
  const res = calculateCoursework(input);

  // Секундный расход топлива B_с = (1540 * 10^6) / (1600 * 3600) = 267.3611 г/с
  assert.ok(
    Math.abs(res.section3.BsGs - 267.36) < 0.01,
    `Ожидалось B_с ≈ 267.36 г/с, получено ${res.section3.BsGs}`
  );

  // 3.1 Твердые частицы (при η_з = 0.78): M_тв = 267.3611 * 10.8 * 0.0026 * (1 - 0.78) ≈ 1.6516 г/с
  assert.ok(
    Math.abs(res.section3.mAshGs - 1.65) < 0.01,
    `Ожидалось M_тв ≈ 1.65 г/с при η_з = 0.78, получено ${res.section3.mAshGs}`
  );

  // При η_з = 0.98: M_тв = 267.3611 * 10.8 * 0.0026 * (1 - 0.98) ≈ 0.1501 г/с
  assert.ok(
    Math.abs(res.etaComparison.eta098.mAshGs - 0.15) < 0.01,
    `Ожидалось M_тв ≈ 0.15 г/с при η_з = 0.98, получено ${res.etaComparison.eta098.mAshGs}`
  );

  // 3.2 Диоксид серы: M_SO2 = 0.02 * 267.3611 * 0.3 * (1 - 0.1) * (1 - 0) ≈ 1.4437 г/с
  assert.ok(
    Math.abs(res.section3.mSo2Gs - 1.44) < 0.01,
    `Ожидалось M_SO2 ≈ 1.44 г/с, получено ${res.section3.mSo2Gs}`
  );

  // 3.3 Оксид углерода: C_CO = 0.75 * 1 * 24.44 = 18.33 кг/т; M_CO = 0.001 * 267.3611 * 18.33 * (1 - 5.5/100) ≈ 4.631 г/с
  assert.ok(
    Math.abs(res.section3.cCoKgTon - 18.33) < 0.01,
    `Ожидалось C_CO = 18.33 кг/т, получено ${res.section3.cCoKgTon}`
  );
  assert.ok(
    Math.abs(res.section3.mCoGs - 4.63) < 0.01,
    `Ожидалось M_CO ≈ 4.63 г/с, получено ${res.section3.mCoGs}`
  );

  // 3.4 Диоксид азота: Q_p = (24.44 * 10^3 * 1540 * 10^3) / (3600 * 1600) ≈ 6534.26 кВт; K_NO2 = 0.24; M_NO2 ≈ 1.568 г/с
  assert.ok(
    Math.abs(res.section3.QpKw - 6534.26) < 1.0,
    `Ожидалось Q_p ≈ 6534 кВт, получено ${res.section3.QpKw}`
  );
  assert.strictEqual(res.section3.effectiveKno2, 0.24);
  assert.ok(
    Math.abs(res.section3.mNo2Gs - 1.57) < 0.01,
    `Ожидалось M_NO2 ≈ 1.57 г/с, получено ${res.section3.mNo2Gs}`
  );
});

test('Разделы 4, 5, 6, 7: Проверка корректности расчетов ОНД-86, КОП, СЗЗ и экономики', () => {
  const input = getDefaultKhabarovskInput();
  const res = calculateCoursework(input);

  // Раздел 4: Объемный расход дымовых газов L_д > 0 и диаметр трубы D > 0
  assert.ok(res.section4.LdM3s > 5 && res.section4.LdM3s < 10);
  assert.ok(res.section4.D > 1.0 && res.section4.D < 2.0);
  assert.ok(res.section4.mSummationGs > res.section3.mNo2Gs);

  // Раздел 5: КОП, категория опасности и СЗЗ по 8 румбам
  assert.ok(res.section5.kopTotal > 0);
  assert.strictEqual(res.section5.szzDirections.length, 8);
  assert.ok(res.section5.Xm > 0);
  assert.ok(res.section5.Cm > 0);
  assert.ok(res.section5.Cx > 0 && res.section5.Cx <= res.section5.Cm);
  assert.ok(res.section5.Cy > 0 && res.section5.Cy <= res.section5.Cx);

  // Раздел 6 и 7: Возможный ущерб без очистки строго больше фактического ущерба с очисткой
  assert.ok(
    res.section6.totalPossibleDamageFull > res.section6.totalActualDamageFull,
    'Возможный ущерб без очистки должен превышать фактический ущерб с очисткой'
  );
  assert.ok(res.section6.preventedDamageTotal > 0);
  assert.ok(res.section7.totalCurrentCostsZtek > 0);
});

test('Контрольный пример БНТУ: г. Калининград, уголь ПАРШ (3.pdf)', () => {
  const input = getKaliningradSampleInput();
  const res = calculateCoursework(input);

  // B_с = (1520 * 10^6) / (1600 * 3600) ≈ 263.89 г/с (950 кг/ч)
  assert.ok(Math.abs(res.section3.BsGs - 263.89) < 0.02);
  assert.strictEqual(res.section3.BhKgh, 950);

  // M_тв = 263.89 * 16.7 * 0.0036 * (1 - 0.84) ≈ 2.538 г/с
  assert.ok(Math.abs(res.section3.mAshGs - 2.54) < 0.02);

  // M_SO2 = 0.02 * 263.89 * 2.0 * (1 - 0.1) ≈ 9.50 г/с
  assert.ok(Math.abs(res.section3.mSo2Gs - 9.5) < 0.02);

  // C_CO = 1 * 1 * 26.25 = 26.25 кг/т; M_CO = 0.001 * 263.89 * 26.25 * (1 - 12/100) ≈ 6.096 г/с
  assert.strictEqual(res.section3.cCoKgTon, 26.25);
  assert.ok(Math.abs(res.section3.mCoGs - 6.1) < 0.02);
});
