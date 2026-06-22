import { Check } from 'lucide-react';

const defaultSteps = [
  { label: 'Employee Draft' },
  { label: 'Manager Review' },
  { label: '2nd Level Review' },
  { label: 'HR Review' },
  { label: 'Approved' },
];

export default function StepIndicator({ currentStep, steps = defaultSteps }) {
  return (
    <div className="flex items-center gap-0 w-full">
      {steps.map((step, i) => {
        const stepNum = i + 1;
        const isComplete = stepNum < currentStep;
        const isCurrent = stepNum === currentStep;

        return (
          <div key={i} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold border-2 transition-all ${
                isComplete ? 'bg-green-500 border-green-500 text-white' :
                isCurrent ? 'bg-blue-600 border-blue-600 text-white' :
                'bg-white border-gray-300 text-gray-400'
              }`}>
                {isComplete ? <Check className="w-4 h-4" /> : stepNum}
              </div>
              <span className={`text-xs mt-1.5 whitespace-nowrap ${isCurrent ? 'font-semibold text-blue-600' : isComplete ? 'text-green-600' : 'text-gray-400'}`}>
                {step.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`flex-1 h-0.5 mx-1 mt-[-16px] ${isComplete ? 'bg-green-500' : 'bg-gray-200'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
