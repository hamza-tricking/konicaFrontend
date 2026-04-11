'use client';

interface ProgressStepProps {
  step: number;
  currentStep: number;
  title: string;
}

export const ProgressStep: React.FC<ProgressStepProps> = ({ step, currentStep, title }) => {
  return (
    <div className={`flex-1 text-center ${step === currentStep ? 'text-blue-900' : 'text-gray-400'}`}>
      <div className={`w-8 h-8 rounded-full mx-auto mb-2 ${
        step === currentStep ? 'bg-blue-900' : 'bg-gray-300'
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
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({ currentStep }) => {
  const steps = [
    { step: 1, title: 'اختر الفترة' },
    { step: 2, title: 'معلومات العميل' },
    { step: 3, title: 'نوع التصوير' },
    { step: 4, title: 'اختر الباقة' },
    { step: 5, title: 'تفضيل الفريق' },
    { step: 6, title: 'إضافات' }
  ];

  return (
    <div className="flex justify-between mb-8">
      {steps.map(({ step, title }) => (
        <ProgressStep key={step} step={step} currentStep={currentStep} title={title} />
      ))}
    </div>
  );
};
