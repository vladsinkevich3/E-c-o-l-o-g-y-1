import React, { useMemo, useState } from 'react';
import {
  Calculator,
  LineChart,
  FileText,
  FileSpreadsheet,
  BookOpen,
  SlidersHorizontal,
  HelpCircle,
} from 'lucide-react';
import {
  calculateCoursework,
  CourseworkInput,
  getDefaultKhabarovskInput,
  getKaliningradSampleInput,
} from './utils/calculations';
import {
  ExportFormatType,
  generateExcelXlsx,
  generateWordDocx,
  triggerFileDownloadBlob,
} from './utils/exporters';
import { SidebarInputs } from './components/SidebarInputs';
import { CalculationSummary } from './components/CalculationSummary';
import { ChartsPanel } from './components/ChartsPanel';
import { ReportPreview } from './components/ReportPreview';
import { InstructionFaqPanel } from './components/InstructionFaqPanel';
import { ReferenceModal } from './components/ReferenceModal';
import { ExportPasswordModal } from './components/ExportPasswordModal';

type WorkspaceTab = 'summary' | 'charts' | 'report' | 'faq';

export default function App() {
  const [input, setInput] = useState<CourseworkInput>(() => getDefaultKhabarovskInput());
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('faq');
  const [isRefOpen, setIsRefOpen] = useState(false);
  const [exportModalFormat, setExportModalFormat] = useState<ExportFormatType | null>(null);
  const [mobileInputsOpen, setMobileInputsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const result = useMemo(() => calculateCoursework(input), [input]);

  const handleExportVerified = async (format: ExportFormatType) => {
    const safeCity = input.cityName.replace(/[^а-яА-Яa-zA-Z0-9]+/g, '_');
    const safeMark = input.fuelMark.replace(/[^а-яА-Яa-zA-Z0-9]+/g, '_');

    try {
      setIsExporting(true);
      if (format === 'excel') {
        const xlsxBlob = await generateExcelXlsx(result);
        triggerFileDownloadBlob(
          xlsxBlob,
          `Инженерная_экология_${safeCity}_${safeMark}.xlsx`
        );
      } else {
        const docxBlob = await generateWordDocx(result);
        triggerFileDownloadBlob(
          docxBlob,
          `Пояснительная_записка_ГОСТ_${safeCity}_${safeMark}.docx`
        );
      }
    } catch (e) {
      console.error('Export error', e);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* 3-зонная верхняя панель рабочей станции */}
      <header className="no-print sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 lg:px-5 flex items-center justify-between gap-3">
        {/* Зона 1: Идентичность и текущий объект */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileInputsOpen((v) => !v)}
            className="lg:hidden p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
            aria-label="Параметры расчета"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
          <div className="w-7 h-7 rounded-lg bg-sky-700 text-white flex items-center justify-center shrink-0 font-mono text-xs font-bold">
            ИЭ
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-semibold text-slate-950 truncate">
              Инженерная экология · Расчет курсовой работы
            </h1>
            <div className="text-[11px] text-slate-500 truncate hidden sm:block">
              Хрусталев Б.М. (гл. VI) · ОНД-86 · {input.cityName} · Уголь {input.fuelMark}
            </div>
          </div>
        </div>

        {/* Зона 2: Переключатель рабочих представлений */}
        <nav
          aria-label="Разделы рабочей области"
          className="hidden md:flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200/80"
        >
          <TabButton
            active={activeTab === 'summary'}
            onClick={() => setActiveTab('summary')}
            icon={<Calculator className="w-3.5 h-3.5" />}
            label="Расчет (1–7)"
          />
          <TabButton
            active={activeTab === 'charts'}
            onClick={() => setActiveTab('charts')}
            icon={<LineChart className="w-3.5 h-3.5" />}
            label="Графики ОНД-86 и СЗЗ"
          />
          <TabButton
            active={activeTab === 'report'}
            onClick={() => setActiveTab('report')}
            icon={<FileText className="w-3.5 h-3.5" />}
            label="Пояснительная записка"
          />
          <TabButton
            active={activeTab === 'faq'}
            onClick={() => setActiveTab('faq')}
            icon={<HelpCircle className="w-3.5 h-3.5" />}
            label="Инструкция и Вопрос-Ответ"
          />
        </nav>

        {/* Зона 3: Справочники и экспорт (защищенный паролем) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsRefOpen(true)}
            className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-slate-500" />
            Справочники
          </button>
          <button
            type="button"
            onClick={() => setExportModalFormat('excel')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-lg transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Excel</span>
          </button>
          <button
            type="button"
            onClick={() => setExportModalFormat('word')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Word (ГОСТ)</span>
          </button>
        </div>
      </header>

      {/* Мобильный переключатель вкладок */}
      <div className="no-print md:hidden bg-white border-b border-slate-200 px-3 py-2 flex items-center gap-1 overflow-x-auto">
        <TabButton
          active={activeTab === 'summary'}
          onClick={() => setActiveTab('summary')}
          icon={<Calculator className="w-3.5 h-3.5" />}
          label="Расчет"
        />
        <TabButton
          active={activeTab === 'charts'}
          onClick={() => setActiveTab('charts')}
          icon={<LineChart className="w-3.5 h-3.5" />}
          label="Графики"
        />
        <TabButton
          active={activeTab === 'report'}
          onClick={() => setActiveTab('report')}
          icon={<FileText className="w-3.5 h-3.5" />}
          label="Записка ГОСТ"
        />
        <TabButton
          active={activeTab === 'faq'}
          onClick={() => setActiveTab('faq')}
          icon={<HelpCircle className="w-3.5 h-3.5" />}
          label="Инструкция и FAQ"
        />
      </div>

      {/* Основная рабочая область: левая консоль параметров + правая расчетная область */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        <div className={`no-print ${mobileInputsOpen ? 'block' : 'hidden'} lg:block`}>
          <SidebarInputs
            input={input}
            result={result}
            onChange={setInput}
            onLoadKhabarovskDefault={() => setInput(getDefaultKhabarovskInput())}
            onLoadKaliningradSample={() => setInput(getKaliningradSampleInput())}
            onOpenReference={() => setIsRefOpen(true)}
          />
        </div>

        <main className="flex-1 min-w-0 p-4 sm:p-6 overflow-x-hidden flex flex-col justify-between gap-6">
          <div>
            {activeTab === 'summary' && (
              <CalculationSummary
                result={result}
                onApplyEta={(etaZ) => setInput((prev) => ({ ...prev, etaZ }))}
                onSwitchToReport={() => setActiveTab('report')}
                onSwitchToCharts={() => setActiveTab('charts')}
                onSwitchToFaq={() => setActiveTab('faq')}
              />
            )}

            {activeTab === 'charts' && <ChartsPanel result={result} />}

            {activeTab === 'report' && (
              <ReportPreview
                result={result}
                onRequestExport={(fmt) => setExportModalFormat(fmt)}
              />
            )}

            {activeTab === 'faq' && (
              <InstructionFaqPanel
                onStartCalculation={() => setActiveTab('summary')}
                onOpenCharts={() => setActiveTab('charts')}
                onOpenReport={() => setActiveTab('report')}
              />
            )}
          </div>

          <footer className="no-print pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <div>
              Методика: Хрусталев Б.М. (Глава VI, с. 454–535) · ОНД-86 · ГОСТ 7.32-2017
            </div>
            <div>
              Создатель:{' '}
              <strong className="text-slate-700">
                Синькевич Владислав Андреевич, ст. гр. 11004224
              </strong>{' '}
              ·{' '}
              <a
                href="https://t.me/w_e_r_t_y_1"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-700 hover:underline font-medium"
              >
                tg: @w_e_r_t_y_1
              </a>
            </div>
          </footer>
        </main>
      </div>

      {/* Модальное окно справочных таблиц */}
      <ReferenceModal
        isOpen={isRefOpen}
        onClose={() => setIsRefOpen(false)}
        selectedFuelId={input.fuelPresetId}
        selectedFurnaceId={input.furnacePresetId}
        selectedCollectorId={input.ashCollectorPresetId}
        selectedCityId={input.cityPresetId}
        onSelectFuel={(fuel) =>
          setInput((prev) => ({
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
          }))
        }
        onSelectFurnace={(furnace) =>
          setInput((prev) => ({
            ...prev,
            furnacePresetId: furnace.id,
            furnaceName: furnace.name,
            fAsh: furnace.f,
            Kco: furnace.Kco,
            alphaAir: furnace.alpha,
            q3: furnace.q3,
            q4: furnace.q4,
            Rco: furnace.R,
          }))
        }
        onSelectCollector={(col) =>
          setInput((prev) => ({
            ...prev,
            ashCollectorPresetId: col.id,
            ashCollectorName: col.name,
            etaZ: col.defaultEtaZ,
            etaSO2Secondary: col.etaSO2Secondary,
            pressureDropPa: col.pressureDropPa,
          }))
        }
        onSelectCity={(city) =>
          setInput((prev) => ({
            ...prev,
            cityPresetId: city.id,
            cityName: city.city,
            A: city.A,
            tAir: city.tAir,
            etaRelief: city.etaRelief,
            windRose: { ...city.windRose },
          }))
        }
      />

      {/* Модальное окно ввода пароля для экспорта Excel / Word */}
      <ExportPasswordModal
        format={exportModalFormat}
        onClose={() => setExportModalFormat(null)}
        onVerified={handleExportVerified}
      />
    </div>
  );
}

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

const TabButton: React.FC<TabButtonProps> = ({ active, onClick, icon, label }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
      active
        ? 'bg-white text-slate-950 shadow-xs'
        : 'text-slate-600 hover:text-slate-900'
    }`}
  >
    {icon}
    {label}
  </button>
);
