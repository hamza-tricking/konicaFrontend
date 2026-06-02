'use client';

import { useState } from 'react';

interface ContactSectionProps {
  isLoading?: boolean;
}

export default function ContactSection({ isLoading = false }: ContactSectionProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert('تم إرسال رسالتك بنجاح! سنتواصل معك قريباً.');
    setFormData({ name: '', email: '', phone: '', message: '' });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className={`text-center mb-24 ${!isLoading ? 'animate-fade-in-up' : ''}`} style={{ animation: 'fadeInUp 0.8s ease-out forwards' }}>
          <h2 className="text-6xl md:text-7xl font-bold relative mb-8">
            <span className="bg-gradient-to-r from-blue-300 via-purple-300 to-pink-300 bg-clip-text text-transparent drop-shadow-3xl filter">
              تواصل معنا
            </span>
            {/* Animated background glow */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 blur-3xl -z-10 animate-pulse"></div>
          </h2>
          {/* Enhanced decorative elements */}
          <div className="relative flex items-center justify-center gap-4">
            <div className="w-20 h-0.5 bg-gradient-to-r from-transparent via-blue-400 to-purple-400"></div>
            <div className="w-3 h-3 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full animate-pulse"></div>
            <div className="w-20 h-0.5 bg-gradient-to-r from-purple-400 via-pink-400 to-transparent"></div>
          </div>
          {/* Subtitle */}
          <p className="text-xl text-white/70 mt-6 font-light tracking-wide">
            نحن هنا للاستماع إليك وتقديم المساعدة
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div className="space-y-8">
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
                    <span className="text-white font-medium text-lg">konicavision@outlook.fr</span>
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
          <div className="group relative">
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
              <form onSubmit={handleContactSubmit} className="space-y-6">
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
                    الرسالة
                  </label>
                  <div className="relative">
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      required
                      rows={4}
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
  );
}
