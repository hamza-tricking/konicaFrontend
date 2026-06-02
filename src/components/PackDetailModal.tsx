'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface PackDetail {
  name: string;
  price: string;
  features: string[];
}

interface PackDetailModalProps {
  show: boolean;
  onClose: () => void;
  pack: PackDetail | null;
}

const PackDetailModal: React.FC<PackDetailModalProps> = ({ show, onClose, pack }) => {
  useEffect(() => {
    if (show) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [show]);

  if (!show || !pack) return null;

  const modalContent = (
    <div
      className="fixed inset-0 bg-black/60 z-[999999] flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-slide-up border border-gray-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-red-700 rounded-t-2xl px-6 py-5">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 text-white/70 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <h3 className="text-xl font-bold text-white text-center">{pack.name}</h3>
        </div>

        <div className="px-6 py-4 border-b border-gray-100 text-center">
          <span className="text-3xl font-bold text-red-700">{pack.price}</span>
        </div>

        <div className="px-6 py-5">
          <ul className="space-y-3">
            {pack.features.map((feature, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="text-red-700 mt-1 flex-shrink-0">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </span>
                <span className="text-gray-700 text-sm leading-relaxed">{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="px-6 pb-6">
          <button
            onClick={onClose}
            className="w-full py-3 bg-red-700 text-white rounded-xl hover:bg-red-800 transition-colors duration-200 font-semibold"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default PackDetailModal;
