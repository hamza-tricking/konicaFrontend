'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { ProgressIndicator } from '@/components/reservation/ProgressIndicator';
import { PeriodSelection } from '@/components/reservation/PeriodSelection';
import { CustomerInfoForm } from '@/components/reservation/CustomerInfoForm';
import { PackSelection } from '@/components/reservation/PackSelection';
import { PhotographyTypeSelection } from '@/components/reservation/PhotographyTypeSelection';
import { TeamPreferenceSelection } from '@/components/reservation/TeamPreferenceSelection';
import { AdditionalItems } from '@/components/reservation/AdditionalItems';
import { InvoiceSummary } from '@/components/reservation/InvoiceSummary';
import { OrderSuccessModal } from '@/components/reservation/OrderSuccessModal';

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
  const [selectedPack, setSelectedPack] = useState('');
  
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
  }, [selectedPack, additionalItems]);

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
        startDate: defaultDate,
        endDate: defaultDate,
        startPeriod: 'morning',
        endPeriod: 'evening',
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
    const selectedPackData = packs.find(p => p._id === selectedPack);
    const packPrice = selectedPackData ? selectedPackData.price : 0;
    const additionalItemsTotal = additionalItems.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    setInvoice({
      packPrice,
      additionalItemsTotal,
      discount: 0,
      totalPrice: packPrice + additionalItemsTotal
    });
  };

  const checkAvailability = async () => {
    if (reservationType === 'single') {
      if (!selectedDate || !selectedPeriod) {
        setAvailabilityResult({
          available: false,
          message: 'يرجى اختيار التاريخ والفترة أولاً'
        });
        return;
      }
    } else if (reservationType === 'multi_day') {
      if (!multiDayPeriods || multiDayPeriods.length === 0 || multiDayPeriods.some(p => !p.startDate || !p.endDate)) {
        setAvailabilityResult({
          available: false,
          message: 'يرجى إدخال فترات متعددة صالحة'
        });
        return;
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
      setAvailabilityResult({
        available: data.success ? data.available : false,
        message: data.success ? data.message : 'حدث خطأ أثناء التحقق',
        conflicts: data.conflicts
      });
    } catch (error) {
      setAvailabilityResult({
        available: false,
        message: 'حدث خطأ أثناء التحقق من التوفر'
      });
    } finally {
      setChecking(false);
    }
  };

  const handleNextStep = async () => {
    // Clear previous step error
    setStepErrors(prev => ({ ...prev, [currentStep]: '' }));
    
    // Debug current step data
    console.log(`=== STEP ${currentStep} DEBUG ===`);
    console.log('selectedDate:', selectedDate);
    console.log('selectedPeriod:', selectedPeriod);
    console.log('customerInfo:', customerInfo);
    console.log('selectedTypes:', selectedTypes);
    console.log('selectedPack:', selectedPack);
    console.log('selectedTeam:', selectedTeam);
    console.log('===========================');
    
    // Validate current step
    let stepError = '';
    
    if (currentStep === 1) {
      if (reservationType === 'single') {
        if (!selectedDate || !selectedPeriod) {
          stepError = 'يرجى اختيار التاريخ والفترة';
        } else {
          // Check availability before proceeding
          await checkAvailability();
          if (availabilityResult && !availabilityResult.available) {
            stepError = availabilityResult.message;
          }
        }
      } else if (reservationType === 'multi_day') {
        if (!multiDayPeriods || multiDayPeriods.length === 0 || multiDayPeriods.some(p => !p.startDate || !p.endDate)) {
          stepError = 'يرجى إدخال فترات متعددة صالحة';
        } else {
          // Check availability before proceeding
          await checkAvailability();
          if (availabilityResult && !availabilityResult.available) {
            stepError = availabilityResult.message;
          }
        }
      }
    } else if (currentStep === 2) {
      if (!customerInfo.name || !customerInfo.phone) {
        stepError = 'يرجى ملء الاسم الكامل ورقم الهاتف';
      } else if (customerInfo.phone.length < 10) {
        stepError = 'رقم الهاتف يجب أن يكون 10 أرقام على الأقل';
      }
    } else if (currentStep === 3) {
      if (selectedTypes.length === 0) {
        stepError = 'يرجى اختيار نوع التصوير';
      }
    } else if (currentStep === 4) {
      console.log('Step 4 validation - selectedPack:', selectedPack);
      if (!selectedPack) {
        stepError = 'يرجى اختيار الباقة';
      }
    } else if (currentStep === 5) {
      if (!selectedTeam) {
        stepError = 'يرجى اختيار تفضيل الفريق';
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
    setError(''); // Clear previous errors
    setLoading(true);
    try {
      // Final validation before submission
      if (!selectedTypes[0]) {
        setError('يرجى اختيار نوع التصوير قبل الإرسال');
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
        pack: selectedPack,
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
        setError(`حدث خطأ: ${responseData.message || 'حدث خطأ أثناء إرسال الطلب'}`);
      }
    } catch (error) {
      console.error('Error submitting reservation:', error);
      setError('حدث خطأ أثناء إرسال طلب الحجز');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated gradient background */}
      <div className="fixed inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
        {/* Animated orbs */}
        <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
        <div className="absolute bottom-0 right-20 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-6000"></div>
        
        {/* Grid pattern overlay */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
          }}
        />
      </div>
      
      {/* Glass morphism overlay */}
      <div className="fixed inset-0 bg-black/20 backdrop-blur-sm" />
      
      <div className="relative z-10 ">
        <Navbar />
        
        <div className="container mx-auto px-4 py-8 mt-[6rem]">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold text-center mb-12 animate-fade-in-up">
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                حجز جديد
              </span>
            </h1>

            {/* Progress Steps */}
            <ProgressIndicator currentStep={currentStep} />

            {/* Step Content */}
            <div className="relative group">
              <div className="absolute -inset-4 bg-gradient-to-br from-blue-500/15 via-purple-500/15 to-pink-500/15 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-all duration-700"></div>
              <div className="relative bg-gradient-to-br from-white/15 via-white/10 to-white/5 backdrop-blur-2xl rounded-3xl border border-white/30 shadow-2xl p-8 hover:from-white/25 hover:via-white/15 hover:to-white/10 hover:shadow-4xl transition-all duration-700">
            {currentStep === 1 && (
              <PeriodSelection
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
                customerInfo={customerInfo}
                onInfoChange={setCustomerInfo}
                error={stepErrors[2]}
              />
            )}

            {currentStep === 3 && (
              <PhotographyTypeSelection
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
                packs={packs}
                selectedPack={selectedPack}
                onPackSelect={(packId) => {
                  console.log('Pack selected:', packId);
                  setSelectedPack(packId);
                }}
              />
            )}

            {currentStep === 5 && (
              <TeamPreferenceSelection
                selectedTeam={selectedTeam}
                onTeamChange={setSelectedTeam}
              />
            )}

            {currentStep === 6 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                  <AdditionalItems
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
                    invoice={invoice}
                    selectedPackName={packs.find(p => p._id === selectedPack)?.name}
                  />
                </div>
              </div>
            )}

            {/* Success Modal */}
            <OrderSuccessModal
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
                packName: packs.find(p => p._id === selectedPack)?.name,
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
                السابق
              </button>
              
              {currentStep === 6 ? (
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="px-6 py-3 bg-blue-900 text-white rounded-lg hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'جاري الإرسال...' : 'إرسال الحجز'}
                </button>
              ) : (
                <button
                  onClick={handleNextStep}
                  className="px-6 py-3 bg-blue-900 text-white rounded-lg hover:bg-blue-800"
                >
                  التالي
                </button>
              )}
            </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  );
}
