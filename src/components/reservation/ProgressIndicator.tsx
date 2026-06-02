'use client';

import {
  getReservationT,
  type ReservationLang,
} from './reservationTranslations';

interface ProgressStepProps {
  step: number;
  currentStep: number;
  title: string;
}

export const ProgressStep: React.FC<ProgressStepProps> = ({ step, currentStep, title }) => {
  return (
    <div className={`flex-1 text-center ${step === currentStep ? 'text-red-700' : 'text-gray-400'}`}>
      <div className={`w-8 h-8 rounded-full mx-auto mb-2 ${
        step === currentStep ? 'bg-red-700' : 'bg-gray-300'
      }`}>
        <span className="text-white flex items-center justify-center h-full">
          {step}
        </span>
      </div>
      <div className="text-sm">{title}</div>
    </div>
  );
};

interface ProgressIndicatorProps {
  currentStep: number;
  lang?: ReservationLang;
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  currentStep,
  lang = 'fr',
}) => {
  const t = getReservationT(lang);
  const steps = [
    { step: 1, title: t.progress.step1 },
    { step: 2, title: t.progress.step2 },
    { step: 3, title: t.progress.step3 },
    { step: 4, title: t.progress.step4 },
    { step: 5, title: t.progress.step5 },
    { step: 6, title: t.progress.step6 },
  ];

  return (
    <div className="flex justify-between mb-8">
      {steps.map(({ step, title }) => (
        <ProgressStep key={step} step={step} currentStep={currentStep} title={title} />
      ))}
    </div>
  );
};
