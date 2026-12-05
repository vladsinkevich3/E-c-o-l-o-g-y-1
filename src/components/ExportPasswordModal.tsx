import React, { useEffect, useRef, useState } from 'react';
import { Lock, X, FileSpreadsheet, FileText, AlertCircle, CheckCircle2 } from 'lucide-react';
import { ExportFormatType, verifyExportPassword } from '../utils/exporters';

interface ExportPasswordModalProps {
  format: ExportFormatType | null;
  onClose: () => void;
  onVerified: (format: ExportFormatType) => void;
}

export const ExportPasswordModal: React.FC<ExportPasswordModalProps> = ({
  format,
  onClose,
  onVerified,
}) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (format) {
      setPassword('');
      setError(null);
      setSuccess(false);
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [format]);

  useEffect(() => {
    if (!format) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [format, onClose]);

  if (!format) return null;

  const isExcel = format === 'excel';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('Введите пароль доступа для выгрузки документа.');
      return;
    }
    if (verifyExportPassword(format, password)) {
      setError(null);
      setSuccess(true);
      onVerified(format);
      setTimeout(() => {
        onClose();
      }, 450);
    } else {
      setError('Неверный пароль доступа. Проверьте раскладку клавиатуры и регистр символов.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            {isExcel ? (
              <FileSpreadsheet className="w-5 h-5 text-emerald-700" />
            ) : (
              <FileText className="w-5 h-5 text-sky-700" />
            )}
            <h2 id="export-modal-title" className="text-sm font-semibold text-slate-900">
              {isExcel
                ? 'Экспорт расчетной книги Excel (.xlsx)'
                : 'Экспорт пояснительной записки Word (.docx)'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors"
            aria-label="Закрыть окно"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="flex items-start gap-3 text-xs text-slate-600 leading-relaxed">
            <Lock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <p>
              Для формирования и скачивания файла{' '}
              <span className="font-medium text-slate-900">
                {isExcel
                  ? 'многолистовой книги Excel (.xlsx, Разделы 1–7 с формулами)'
                  : 'пояснительной записки Word (.docx по ГОСТ 7.32-2017 с уравнениями и чертежами)'}
              </span>{' '}
              введите пароль доступа.
            </p>
          </div>

          <div>
            <label
              htmlFor="export-password-input"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Пароль доступа
            </label>
            <input
              ref={inputRef}
              id="export-password-input"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Введите пароль..."
              autoComplete="off"
              className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600/25 focus:border-sky-600 transition-colors"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Пароль подтвержден. Формирование файла...</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Отмена
            </button>
            <button
              type="submit"
              className={`px-4 py-2 text-xs font-medium text-white rounded-lg transition-colors ${
                isExcel
                  ? 'bg-emerald-700 hover:bg-emerald-800'
                  : 'bg-sky-700 hover:bg-sky-800'
              }`}
            >
              Подтвердить и скачать
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
