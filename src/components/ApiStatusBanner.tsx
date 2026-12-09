import React from 'react';
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import type { ApiErrorInfo } from '../types/question';

interface ApiStatusBannerProps {
  isLoading: boolean;
  error: ApiErrorInfo | null;
  onRetry: () => void;
}

export const ApiStatusBanner: React.FC<ApiStatusBannerProps> = ({
  isLoading,
  error,
  onRetry,
}) => {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <Loader2 className="h-9 w-9 animate-spin text-[#0D9488]" />
        <h3 className="mt-4 font-display text-lg font-bold text-[#0F2942]">
          Retrieving Anatomy Questions
        </h3>
        <p className="mt-1.5 max-w-md text-sm text-slate-600">
          Fetching verified Anatomy records from the Hugging Face MedMCQA Dataset Viewer API...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-[#0F2942]">
                Unable to Retrieve Questions
              </h3>
              <p className="mt-1 text-sm text-slate-600">{error.message}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onRetry}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#0F2942] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0A1E33] transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    );
  }

  return null;
};
