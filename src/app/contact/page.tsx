'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';

// Add custom styles for contact page
const contactStyles = `
  @keyframes blob {
    0% {
      transform: translate(0px, 0px) scale(1);
    }
    33% {
      transform: translate(30px, -50px) scale(1.1);
    }
    66% {
      transform: translate(-20px, 20px) scale(0.9);
    }
    100% {
      transform: translate(0px, 0px) scale(1);
    }
  }
  .animate-blob {
    animation: blob 7s infinite;
  }
  .animation-delay-2000 {
    animation-delay: 2s;
  }
  .animation-delay-4000 {
    animation-delay: 4s;
  }
  .animation-delay-6000 {
    animation-delay: 6s;
  }
  
  /* Content animations */
  @keyframes fadeInUp {
    0% {
      opacity: 0;
      transform: translateY(30px);
    }
    100% {
      opacity: 1;
      transform: translateY(0);
    }
  }
  @keyframes fadeIn {
    0% {
      opacity: 0;
    }
    100% {
      opacity: 1;
    }
  }
  @keyframes slideInLeft {
    0% {
      opacity: 0;
      transform: translateX(-50px);
    }
    100% {
      opacity: 1;
      transform: translateX(0);
    }
  }
  @keyframes slideInRight {
    0% {
      opacity: 0;
      transform: translateX(50px);
    }
    100% {
      opacity: 1;
      transform: translateX(0);
    }
  .animate-fade-in-up {
    animation: fadeInUp 0.8s ease-out forwards;
  }
  .animate-fade-in {
    animation: fadeIn 0.6s ease-out forwards;
  }
  .animate-slide-in-left {
    animation: slideInLeft 0.8s ease-out forwards;
  }
  .animate-slide-in-right {
    animation: slideInRight 0.8s ease-out forwards;
  }
`;

export default function ContactPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  // Inject custom styles
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = contactStyles;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission here
    console.log('Form submitted:', formData);
    alert('تم إرسال رسالتك بنجاح!');
    // Reset form
    setFormData({
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: ''
    });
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
      
      <div className="relative z-10">
        <Navbar />
        
        {/* Hero Section */}
        <section className="relative h-96 flex items-center justify-center overflow-hidden">
          {/* Background Pattern */}
          <div 
            className="absolute inset-0 opacity-20"
          />
          
          {/* Hero Content */}
          <div className="relative z-10 text-center text-white px-4">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 animate-fade-in-up">
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                تواصل معنا
              </span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 max-w-2xl mx-auto animate-fade-in-up animation-delay-200">
              نحن هنا للاستماع إليك وتقديم المساعدة
            </p>
          </div>
        </section>

        {/* Contact Content */}
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Contact Info */}
              <div className="space-y-8 animate-slide-in-left">
                {/* Contact Info Card */}
                <div className="group relative">
                  <div className="absolute -inset-4 bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-all duration-700"></div>
                  <div className="relative bg-gradient-to-br from-white/15 via-white/10 to-white/5 backdrop-blur-2xl rounded-3xl border border-white/30 shadow-2xl p-8 hover:from-white/25 hover:via-white/15 hover:to-white/10 hover:shadow-4xl transition-all duration-700">
                    {/* Animated particles */}
                    <div className="absolute inset-0 opacity-20">
                      <div className="absolute top-2 right-2 w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
                      <div className="absolute bottom-4 left-3 w-2 h-2 bg-purple-400 rounded-full animate-ping" style={{ animationDelay: '0.8s' }}></div>
                    </div>
                    
                    <h3 className="text-2xl font-bold mb-8 bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent">
                      معلومات الاتصال
                    </h3>
                    <div className="space-y-6">
                      <div className="group/item flex items-center p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                        <div className="relative">
                          <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full blur-md opacity-0 group-hover/item:opacity-100 transition-opacity duration-300"></div>
                          <svg className="relative w-8 h-8 text-blue-300 ml-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                        </div>
                        <span className="text-white font-medium text-lg">+213 123 456 789</span>
                      </div>
                      <div className="group/item flex items-center p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                        <div className="relative">
                          <div className="absolute inset-0 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full blur-md opacity-0 group-hover/item:opacity-100 transition-opacity duration-300"></div>
                          <svg className="relative w-8 h-8 text-purple-300 ml-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <span className="text-white font-medium text-lg">info@konica.dz</span>
                      </div>
                      <div className="group/item flex items-center p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                        <div className="relative">
                          <div className="absolute inset-0 bg-gradient-to-br from-pink-400 to-blue-400 rounded-full blur-md opacity-0 group-hover/item:opacity-100 transition-opacity duration-300"></div>
                          <svg className="relative w-8 h-8 text-pink-300 ml-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        </div>
                        <span className="text-white font-medium text-lg">الجزائر، العاصمة</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Social Media Card */}
                <div className="group relative">
                  <div className="absolute -inset-4 bg-gradient-to-br from-pink-500/20 via-blue-500/20 to-purple-500/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-all duration-700"></div>
                  <div className="relative bg-gradient-to-br from-white/15 via-white/10 to-white/5 backdrop-blur-2xl rounded-3xl border border-white/30 shadow-2xl p-8 hover:from-white/25 hover:via-white/15 hover:to-white/10 hover:shadow-4xl transition-all duration-700">
                    <h3 className="text-2xl font-bold mb-8 bg-gradient-to-r from-white via-purple-100 to-pink-100 bg-clip-text text-transparent">
                      تابعنا على
                    </h3>
                    <div className="flex gap-6">
                      <a href="#" className="group/link relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full blur-lg opacity-0 group-hover/link:opacity-100 transition-all duration-500 scale-125"></div>
                        <div className="relative w-16 h-16 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-2xl font-bold hover:scale-110 transition-all duration-300 shadow-xl">
                          f
                        </div>
                      </a>
                      <a href="#" className="group/link relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full blur-lg opacity-0 group-hover/link:opacity-100 transition-all duration-500 scale-125"></div>
                        <div className="relative w-16 h-16 bg-gradient-to-br from-purple-500 via-pink-500 to-blue-500 rounded-full flex items-center justify-center text-white text-2xl hover:scale-110 transition-all duration-300 shadow-xl">
                          📷
                        </div>
                      </a>
                      <a href="#" className="group/link relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-pink-400 to-blue-400 rounded-full blur-lg opacity-0 group-hover/link:opacity-100 transition-all duration-500 scale-125"></div>
                        <div className="relative w-16 h-16 bg-gradient-to-br from-pink-500 via-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-2xl hover:scale-110 transition-all duration-300 shadow-xl">
                          🎬
                        </div>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Contact Form */}
              <div className="group relative animate-slide-in-right">
                <div className="absolute -inset-4 bg-gradient-to-br from-purple-500/20 via-pink-500/20 to-blue-500/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-all duration-700"></div>
                <div className="relative bg-gradient-to-br from-white/15 via-white/10 to-white/5 backdrop-blur-2xl rounded-3xl border border-white/30 shadow-2xl p-8 hover:from-white/25 hover:via-white/15 hover:to-white/10 hover:shadow-4xl transition-all duration-700">
                  {/* Animated particles */}
                  <div className="absolute inset-0 opacity-20">
                    <div className="absolute top-4 right-4 w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                    <div className="absolute bottom-3 left-5 w-3 h-3 bg-pink-400 rounded-full animate-ping" style={{ animationDelay: '1.2s' }}></div>
                  </div>
                  
                  <h3 className="text-2xl font-bold mb-8 bg-gradient-to-r from-white via-purple-100 to-pink-100 bg-clip-text text-transparent">
                    أرسل لنا رسالة
                  </h3>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="group/field">
                      <label className="block text-sm font-medium text-white/80 mb-2 group-hover/field:text-white transition-colors duration-300">
                        الاسم الكامل
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          required
                          className="w-full px-4 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400 focus:bg-white/20 transition-all duration-300"
                          placeholder="أدخل اسمك"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 to-pink-400/20 rounded-2xl opacity-0 group-hover/field:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                      </div>
                    </div>
                    <div className="group/field">
                      <label className="block text-sm font-medium text-white/80 mb-2 group-hover/field:text-white transition-colors duration-300">
                        البريد الإلكتروني
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          required
                          className="w-full px-4 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 focus:bg-white/20 transition-all duration-300"
                          placeholder="أدخل بريدك الإلكتروني"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-2xl opacity-0 group-hover/field:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                      </div>
                    </div>
                    <div className="group/field">
                      <label className="block text-sm font-medium text-white/80 mb-2 group-hover/field:text-white transition-colors duration-300">
                        رقم الهاتف
                      </label>
                      <div className="relative">
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          required
                          className="w-full px-4 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-pink-400 focus:bg-white/20 transition-all duration-300"
                          placeholder="أدخل رقم هاتفك"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-pink-400/20 to-blue-400/20 rounded-2xl opacity-0 group-hover/field:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                      </div>
                    </div>
                    <div className="group/field">
                      <label className="block text-sm font-medium text-white/80 mb-2 group-hover/field:text-white transition-colors duration-300">
                        الموضوع
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          name="subject"
                          value={formData.subject}
                          onChange={handleInputChange}
                          required
                          className="w-full px-4 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-green-400 focus:bg-white/20 transition-all duration-300"
                          placeholder="موضوع الرسالة"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-green-400/20 to-emerald-400/20 rounded-2xl opacity-0 group-hover/field:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                      </div>
                    </div>
                    <div className="group/field">
                      <label className="block text-sm font-medium text-white/80 mb-2 group-hover/field:text-white transition-colors duration-300">
                        الرسالة
                      </label>
                      <div className="relative">
                        <textarea
                          name="message"
                          value={formData.message}
                          onChange={handleInputChange}
                          required
                          rows={5}
                          className="w-full px-4 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400 focus:bg-white/20 transition-all duration-300 resize-none"
                          placeholder="اكتب رسالتك هنا"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 to-pink-400/20 rounded-2xl opacity-0 group-hover/field:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="group/btn relative w-full py-4 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 text-white rounded-2xl font-bold text-lg hover:from-purple-600 hover:via-pink-600 hover:to-blue-600 transition-all duration-500 shadow-xl hover:shadow-2xl hover:scale-105 overflow-hidden"
                    >
                      <span className="relative z-10">إرسال الرسالة</span>
                      
                      {/* Shimmer effect */}
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover/btn:opacity-100 transition-all duration-1000 -translate-x-full group-hover/btn:translate-x-full"></div>
                      
                      {/* Glow effect */}
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-400/50 via-pink-400/50 to-blue-400/50 blur-lg opacity-0 group-hover/btn:opacity-100 transition-opacity duration-500"></div>
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
