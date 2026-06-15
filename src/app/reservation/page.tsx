'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { ProgressIndicator } from '@/components/reservation/ProgressIndicator';
import { PeriodSelection } from '@/components/reservation/PeriodSelection';
import { CustomerInfoForm } from '@/components/reservation/CustomerInfoForm';
import { PackSelection } from '@/components/reservation/PackSelection';
import { PhotographyTypeSelection } from '@/components/reservation/PhotographyTypeSelection';
import { TeamPreferenceSelection } from '@/components/reservation/TeamPreferenceSelection';
import { AdditionalItems } from '@/components/reservation/AdditionalItems';
import { InvoiceSummary } from '@/components/reservation/InvoiceSummary';
import { OrderSuccessModal } from '@/components/reservation/OrderSuccessModal';
import {
  getReservationT,
  type ReservationLang,
} from '@/components/reservation/reservationTranslations';
import {
  translateAvailabilityMessage,
  translateAvailabilityConflicts,
} from '@/utils/availabilityMessages';

interface Pack {
  _id: string;
  name: string;
  description: string;
  price: number;
  features: string[];
  photo?: string;
}

interface TypePhotographie {
  _id: string;
  name: string;
  description: string;
  photo?: string;
}

interface ExtraService {
  _id: string;
  name: string;
  description: string;
  photo?: string;
  isActive: boolean;
  price: number;
}

interface AdditionalItem {
  name: string;
  price: number;
  quantity: number;
  serviceId?: string;
}

export default function ReservationPage() {
  const router = useRouter();
  const [currentLang, setCurrentLang] = useState<ReservationLang>('fr');
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [stepErrors, setStepErrors] = useState<{[key: number]: string}>({});
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  
  // Step 1: Period Selection
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]); // Default to today's date
  const [selectedPeriod, setSelectedPeriod] = useState<'morning' | 'evening' | ''>('');
  const [reservationType, setReservationType] = useState<'single' | 'multi_day'>('single');
  const [multiDayPeriods, setMultiDayPeriods] = useState<any[]>([]);
  const [checking, setChecking] = useState(false);
  const [availabilityResult, setAvailabilityResult] = useState<{
    available: boolean;
    message: string;
    conflicts?: any[];
  } | null>(null);
  
  // Step 2: Customer Information
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    email: '',
    location: '',
    groomName: '',
    brideName: '',
    hallName: ''
  });
  
  // Step 3: Pack Selection
  const [packs, setPacks] = useState<Pack[]>([]);
  const [selectedPacks, setSelectedPacks] = useState<string[]>([]);
  
  // Step 4: Photography Type Selection
  const [photographyTypes, setPhotographyTypes] = useState<TypePhotographie[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  
  // Step 5: Team Preference
  const [selectedTeam, setSelectedTeam] = useState<'females' | 'males' | 'any' | ''>('');
  
  // Step 6: Additional Items
  const [extraServices, setExtraServices] = useState<ExtraService[]>([]);
  const [additionalItems, setAdditionalItems] = useState<AdditionalItem[]>([]);
  const [clientNotes, setClientNotes] = useState('');
  
  // Invoice Summary
  const [invoice, setInvoice] = useState({
    packPrice: 0,
    additionalItemsTotal: 0,
    discount: 0,
    totalPrice: 0
  });

  useEffect(() => {
    const savedLang = localStorage.getItem('lang') as ReservationLang;
    if (savedLang) setCurrentLang(savedLang);

    const handleSync = () => {
      const lang = localStorage.getItem('lang') as ReservationLang;
      if (lang) setCurrentLang(lang);
    };

    window.addEventListener('languageChange', handleSync);
    return () => window.removeEventListener('languageChange', handleSync);
  }, []);

  useEffect(() => {
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = currentLang;
  }, [currentLang]);

  useEffect(() => {
    loadPacks();
    loadPhotographyTypes();
    loadExtraServices();
    
    // Check for URL parameters and pre-fill date, period, type, and periods
    const urlParams = new URLSearchParams(window.location.search);
    const date = urlParams.get('date');
    const period = urlParams.get('period') as 'morning' | 'evening';
    const type = urlParams.get('type') as 'single' | 'multi_day';
    const periodsParam = urlParams.get('periods');
    
    // Handle single day reservation parameters
    if (date) {
      setSelectedDate(date);
    }
    if (period && (period === 'morning' || period === 'evening')) {
      setSelectedPeriod(period);
    }
    
    // Handle multi-day reservation parameters
    if (type === 'multi_day' && periodsParam) {
      try {
        const parsedPeriods = JSON.parse(decodeURIComponent(periodsParam));
        if (Array.isArray(parsedPeriods) && parsedPeriods.length > 0) {
          setReservationType('multi_day');
          setMultiDayPeriods(parsedPeriods);
        }
      } catch (error) {
        console.error('Error parsing periods parameter:', error);
      }
    } else if (type === 'single') {
      setReservationType('single');
    }
  }, []);

  useEffect(() => {
    calculateInvoice();
  }, [selectedPacks, additionalItems]);

  // Clear availability result when date or period changes
  useEffect(() => {
    setAvailabilityResult(null);
    // Clear step error for step 1 when date or period changes
    setStepErrors(prev => ({ ...prev, 1: '' }));
  }, [selectedDate, selectedPeriod]);

  // Add default period when switching to multi-day
  useEffect(() => {
    if (reservationType === 'multi_day' && multiDayPeriods.length === 0) {
      // Use the currently selected date or today as default
      const defaultDate = selectedDate || new Date().toISOString().split('T')[0];
      setMultiDayPeriods([{
        date: defaultDate,
        period: 'morning',
        description: ''
      }]);
    }
  }, [reservationType, selectedDate]);

  const loadPacks = async () => {
    try {
      const response = await fetch('https://dmtart.pro/konica/api/packs');
      if (response.ok) {
        const data = await response.json();
        console.log('Loaded packs:', data);
        setPacks(data);
      }
    } catch (error) {
      console.error('Error loading packs:', error);
    }
  };

  const loadPhotographyTypes = async () => {
    try {
      const response = await fetch('https://dmtart.pro/konica/api/type-photographie');
      if (response.ok) {
        const data = await response.json();
        console.log('Loaded photography types:', data);
        setPhotographyTypes(data);
      }
    } catch (error) {
      console.error('Error loading photography types:', error);
    }
  };

  const loadExtraServices = async () => {
    try {
      const response = await fetch('https://dmtart.pro/konica/api/extra-services');
      if (response.ok) {
        const data = await response.json();
        setExtraServices(data);
      }
    } catch (error) {
      console.error('Error loading extra services:', error);
    }
  };

  const calculateInvoice = () => {
    const packPrice = selectedPacks.reduce((sum, packId) => {
      const pack = packs.find(p => p._id === packId);
      return sum + (pack ? pack.price : 0);
    }, 0);
    const additionalItemsTotal = additionalItems.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    setInvoice({
      packPrice,
      additionalItemsTotal,
      discount: 0,
      totalPrice: packPrice + additionalItemsTotal
    });
  };

  const checkAvailability = async () => {
    const err = getReservationT(currentLang).errors;

    if (reservationType === 'single') {
      if (!selectedDate || !selectedPeriod) {
        const result = {
          available: false,
          message: err.selectDatePeriodFirst,
        };
        setAvailabilityResult(result);
        return result;
      }
    } else if (reservationType === 'multi_day') {
      if (!multiDayPeriods || multiDayPeriods.length === 0 || multiDayPeriods.some(p => !p.date || !p.period)) {
        const result = {
          available: false,
          message: err.invalidMultiDay,
        };
        setAvailabilityResult(result);
        return result;
      }
    }

    setChecking(true);
    try {
      let url;
      if (reservationType === 'single') {
        url = `https://dmtart.pro/konica/api/orders/check-availability?date=${selectedDate}&period=${selectedPeriod}`;
      } else {
        url = `https://dmtart.pro/konica/api/orders/check-availability?reservationType=multi_day&multiDayPeriods=${encodeURIComponent(JSON.stringify(multiDayPeriods))}`;
      }

      const response = await fetch(url);
      const data = await response.json();
      const apiMessage = data.success
        ? data.message
        : err.checkFailed;
      const result = {
        available: data.success ? data.available : false,
        message: translateAvailabilityMessage(apiMessage, currentLang),
        conflicts: translateAvailabilityConflicts(data.conflicts, currentLang),
      };
      setAvailabilityResult(result);
      return result;
    } catch {
      const result = {
        available: false,
        message: err.checkAvailabilityFailed,
      };
      setAvailabilityResult(result);
      return result;
    } finally {
      setChecking(false);
    }
  };

  const handleNextStep = async () => {
    setStepErrors((prev) => ({ ...prev, [currentStep]: '' }));

    const err = getReservationT(currentLang).errors;
    let stepError = '';

    if (currentStep === 1) {
      if (reservationType === 'single') {
        if (!selectedDate || !selectedPeriod) {
          stepError = err.selectDatePeriod;
        } else {
          const result = await checkAvailability();
          if (result && !result.available) {
            stepError = result.message;
          }
        }
      } else if (reservationType === 'multi_day') {
        if (!multiDayPeriods || multiDayPeriods.length === 0 || multiDayPeriods.some(p => !p.date || !p.period)) {
          stepError = err.invalidMultiDay;
        } else {
          const result = await checkAvailability();
          if (result && !result.available) {
            stepError = result.message;
          }
        }
      }
    } else if (currentStep === 2) {
      if (!customerInfo.name || !customerInfo.phone) {
        stepError = err.namePhoneRequired;
      } else if (customerInfo.phone.length < 10) {
        stepError = err.phoneMinLength;
      }
    } else if (currentStep === 3) {
      if (selectedTypes.length === 0) {
        stepError = err.selectPhotographyType;
      }
    } else if (currentStep === 4) {
      if (selectedPacks.length === 0) {
        stepError = err.selectPack;
      }
    } else if (currentStep === 5) {
      if (!selectedTeam) {
        stepError = err.selectTeam;
      }
    }
    
    if (stepError) {
      setStepErrors(prev => ({ ...prev, [currentStep]: stepError }));
      return;
    }
    
    if (currentStep < 6) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleServiceToggle = (service: ExtraService) => {
    const existingIndex = additionalItems.findIndex(item => item.serviceId === service._id);
    
    if (existingIndex !== -1) {
      // Remove the service if it exists
      const updatedItems = additionalItems.filter((_, index) => index !== existingIndex);
      setAdditionalItems(updatedItems);
    } else {
      // Add the service if it doesn't exist (quantity = 1)
      setAdditionalItems([...additionalItems, {
        name: service.name,
        price: service.price,
        quantity: 1,
        serviceId: service._id
      }]);
    }
  };

  const handleRemoveItem = (index: number) => {
    setAdditionalItems(additionalItems.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    const t = getReservationT(currentLang);
    setError('');
    setLoading(true);
    try {
      if (!selectedTypes[0]) {
        setError(t.errors.selectTypeBeforeSubmit);
        setLoading(false);
        return;
      }

      const reservationData = {
        customerName: customerInfo.name,
        customerPhone: customerInfo.phone,
        customerEmail: customerInfo.email || undefined,
        location: customerInfo.location || undefined,
        groomName: customerInfo.groomName || undefined,
        brideName: customerInfo.brideName || undefined,
        hallName: customerInfo.hallName || undefined,
        reservationType,
        ...(reservationType === 'single' ? {
          date: new Date(selectedDate),
          period: selectedPeriod
        } : {
          multiDayPeriods
        }),
        packs: selectedPacks,
        typePhotographie: selectedTypes[0] || undefined, // Handle empty array
        teamPreference: selectedTeam,
        additionalItems: additionalItems.map(item => ({
          ...item,
          price: item.price || 0 // Ensure price is not undefined
        })),
        notes: clientNotes || undefined,
        invoice: {
          packPrice: invoice.packPrice || 0,
          additionalCharges: invoice.additionalItemsTotal || 0,
          discount: invoice.discount || 0,
          totalPrice: invoice.totalPrice || 0
        }
      };

      console.log('=== SUBMISSION DEBUG ===');
      console.log('selectedTypes array:', selectedTypes);
      console.log('selectedTypes[0]:', selectedTypes[0]);
      console.log('Final typePhotographie value:', selectedTypes[0] || undefined);
      console.log('photographyTypes loaded:', photographyTypes);
      console.log('======================');

      console.log('Sending order data:', reservationData);

      const response = await fetch('https://dmtart.pro/konica/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reservationData),
      });

      const responseData = await response.json();
      console.log('Response:', responseData);

      if (response.ok) {
        setShowSuccessModal(true);
      } else {
        const msg = responseData.message || t.errors.submitFailed;
        setError(t.errors.submitError(translateAvailabilityMessage(msg, currentLang)));
      }
    } catch (error) {
      console.error('Error submitting reservation:', error);
      setError(t.errors.submitFailed);
    } finally {
      setLoading(false);
    }
  };

  const t = getReservationT(currentLang);

  return (
    <div className="bg-white" dir={currentLang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Header with Logo */}
      <header className="relative pt-0 pb-6 px-4">
        {/* Corner Graphics */}
        <div className="absolute top-0 left-0 w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 lg:w-[28rem] lg:h-[28rem] overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full">
            <div 
              className="absolute top-0 left-0 w-full h-full bg-red-700"
              style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
            />
            <div className="absolute top-0 left-0 w-full h-full bg-white p-1" style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)', zIndex: 99999 }}>
              <Image
                src="/konica home page/the top left2.jpg"
                alt="Corner decoration"
                fill
                className="object-cover"
                style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
              />
            </div>
          </div>
        </div>
        
        <div className="absolute top-0 right-0 w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 lg:w-80 lg:h-80 overflow-hidden">
          <div className="absolute top-0 right-0 w-full h-full">
            <div 
              className="absolute top-0 right-1 w-full h-full bg-red-700"
              style={{ clipPath: 'circle(100% at 100% 0%)' }}
            />
            <div className="absolute top-0 right-0 w-full h-full bg-white p-1" style={{ clipPath: 'circle(100% at 100% 0%)', zIndex: 99999 }}>
              <Image
                src="/konica home page/the top right.jpg"
                alt="Corner decoration"
                fill
                className="object-cover"
                style={{ clipPath: 'circle(calc(100% - 4px) at 100% 0%)' }}
              />
            </div>
          </div>
        </div>

        {/* Logo and Text */}
        <div className="relative z-10 flex flex-col items-center px-4">
          <Image
            src="/logo2.png"
            alt="KONICA VISION PRODUCTION"
            width={200}
            height={80}
            className="h-16 w-auto object-contain mb-2 sm:h-20 sm:mb-3"
          />
          
          <div className="flex items-center gap-2 sm:gap-4 mb-2">
            <div className="w-16 sm:w-24 h-0.5 bg-red-700"></div>
            <span className="text-red-700 font-bold tracking-wider text-xs sm:text-sm">PRODUCTION</span>
            <div className="w-16 sm:w-24 h-0.5 bg-red-700"></div>
          </div>
          
          <p className="text-xs text-gray-600 font-light tracking-wide hidden sm:block whitespace-pre-line" style={{ letterSpacing: '0.1em' }}>SOCIÉTÉ DE PRODUCTION{'\n'}ET DE DIFFUSION MÉDIATIQUE</p>
        </div>
      </header>

      <main className="relative z-10 px-6 py-4 max-w-7xl mx-auto bg-white">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-center mb-8">
            <span className="text-black">{t.pageTitleBlack}</span>{' '}
            <span className="text-red-700">{t.pageTitleRed}</span>
          </h1>

            <ProgressIndicator currentStep={currentStep} lang={currentLang} />

            {/* Step Content */}
            <div className="relative group mt-8">
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 sm:p-8 relative z-10">
            {currentStep === 1 && (
              <PeriodSelection
                lang={currentLang}
                selectedDate={selectedDate}
                selectedPeriod={selectedPeriod}
                onDateChange={setSelectedDate}
                onPeriodChange={setSelectedPeriod}
                error={stepErrors[1]}
                checking={checking}
                availabilityResult={availabilityResult}
                onCheckAvailability={checkAvailability}
                reservationType={reservationType}
                onReservationTypeChange={setReservationType}
                multiDayPeriods={multiDayPeriods}
                onMultiDayPeriodsChange={setMultiDayPeriods}
              />
            )}

            {currentStep === 2 && (
              <CustomerInfoForm
                lang={currentLang}
                customerInfo={customerInfo}
                onInfoChange={setCustomerInfo}
                error={stepErrors[2]}
              />
            )}

            {currentStep === 3 && (
              <PhotographyTypeSelection
                lang={currentLang}
                photographyTypes={photographyTypes}
                selectedTypes={selectedTypes}
                onTypeToggle={(typeId) => {
                  console.log('Photography type clicked:', typeId);
                  // Only allow one selection
                  setSelectedTypes([typeId]);
                  console.log('selectedTypes after click:', [typeId]);
                }}
              />
            )}

            {currentStep === 4 && (
              <PackSelection
                lang={currentLang}
                packs={packs}
                selectedPacks={selectedPacks}
                onPackSelect={(packId) => {
                  console.log('Pack selected:', packId);
                  if (!selectedPacks.includes(packId)) {
                    setSelectedPacks([...selectedPacks, packId]);
                  }
                }}
                onPackRemove={(packId) => {
                  setSelectedPacks(selectedPacks.filter(id => id !== packId));
                }}
              />
            )}

            {currentStep === 5 && (
              <TeamPreferenceSelection
                lang={currentLang}
                selectedTeam={selectedTeam}
                onTeamChange={setSelectedTeam}
              />
            )}

            {currentStep === 6 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                  <AdditionalItems
                    lang={currentLang}
                    additionalItems={additionalItems}
                    extraServices={extraServices}
                    onServiceToggle={handleServiceToggle}
                    onRemoveItem={(index) => {
                      const updatedItems = additionalItems.filter((_, i) => i !== index);
                      setAdditionalItems(updatedItems);
                    }}
                    clientNotes={clientNotes}
                    onNotesChange={setClientNotes}
                  />
                </div>
                <div>
                  <InvoiceSummary
                    lang={currentLang}
                    invoice={invoice}
                    selectedPackNames={selectedPacks.map(id => packs.find(p => p._id === id)?.name).filter(Boolean) as string[]}
                  />
                </div>
              </div>
            )}

            {/* Success Modal */}
            <OrderSuccessModal
              lang={currentLang}
              isOpen={showSuccessModal}
              onClose={() => {
                setShowSuccessModal(false);
                router.push('/');
              }}
              orderData={{
                customerName: customerInfo.name,
                customerPhone: customerInfo.phone,
                customerEmail: customerInfo.email,
                reservationType,
                date: selectedDate,
                period: selectedPeriod,
                multiDayPeriods,
                packNames: selectedPacks.map(id => packs.find(p => p._id === id)?.name).filter(Boolean) as string[],
                totalPrice: invoice.totalPrice
              }}
            />

            {/* Error Message */}
            {error && (
              <div className="my-6 p-4 bg-red-50 border border-red-200 rounded-xl">
                <div className="flex items-center">
                  <svg className="w-5 h-5 text-red-500 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-red-700 font-medium">{error}</span>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8">
              <button
                onClick={handlePreviousStep}
                disabled={currentStep === 1}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t.nav.previous}
              </button>
              
              {currentStep === 6 ? (
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="px-6 py-3 bg-red-700 text-white rounded-lg hover:bg-red-800 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? t.nav.submitting : t.nav.submit}
                </button>
              ) : (
                <button
                  onClick={handleNextStep}
                  className="px-6 py-3 bg-red-700 text-white rounded-lg hover:bg-red-800"
                >
                  {t.nav.next}
                </button>
              )}
            </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
