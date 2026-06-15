'use client';

import { useEffect, useState } from 'react';
import DotGrid from "@/components/test";
import Image from 'next/image';

const frContent = {
  title1: 'À propos de',
  title2: 'Konica',
  paragraphs: [
    'Konica Vision est une entreprise spécialisée dans la couverture audiovisuelle, la production médiatique et l\'organisation d\'événements, qui s\'efforce de fournir des services professionnels de haute qualité alliant créativité, précision et innovation.',
    'Nous mettons notre expertise et nos équipements modernes au service de nos clients pour immortaliser les plus beaux moments et créer un contenu visuel distinctif, à travers la photographie, la vidéo, la prise de vue aérienne par drones, la production et l\'enregistrement de podcasts, la diffusion en direct, le montage, la conception de contenu numérique, ainsi que la couverture professionnelle des mariages et des événements familiaux et officiels.',
    'Convaincus de l\'importance de l\'évolution numérique et de la facilitation de nos services, nous avons mis en place une plateforme électronique intégrée permettant à nos clients de consulter nos services, de demander des renseignements, de réserver des rendez-vous, de créer des contrats électroniquement et d\'effectuer des paiements en toute simplicité et sécurité.',
    'Nous travaillons chez Konica Vision selon des normes professionnelles garantissant une haute qualité, le respect des délais et une attention particulière aux moindres détails, car nous croyons que chaque projet mérite d\'être présenté de la meilleure façon possible.',
    'Que vous cherchiez à immortaliser un souvenir spécial, à produire un contenu professionnel pour votre marque, ou à assurer une couverture médiatique complète de vos événements, l\'équipe de Konica Vision met son expertise et sa créativité à votre disposition pour obtenir les meilleurs résultats.',
    'Konica Vision… Votre vision, nous la créons avec créativité et la documentons avec professionnalisme.'
  ],
  subtitle: 'SOCIÉTÉ DE PRODUCTION ET DE DIFFUSION MÉDIATIQUE'
};

const arContent = {
  title1: 'عن',
  title2: 'كونيكا',
  paragraphs: [
    'Konica Vision هي مؤسسة متخصصة في التغطية السمعية البصرية، الإنتاج الإعلامي، وتنظيم المناسبات، تسعى إلى تقديم خدمات احترافية عالية الجودة تجمع بين الإبداع، الدقة، والابتكار.',
    'نضع خبرتنا وتجهيزاتنا الحديثة في خدمة زبائننا لتوثيق أجمل اللحظات وصناعة محتوى بصري مميز، من خلال خدمات التصوير الفوتوغرافي، تصوير الفيديو، التصوير الجوي بالطائرات بدون طيار (Drone)، تصوير وإنتاج البودكاست، البث المباشر، المونتاج، وتصميم المحتوى الرقمي، بالإضافة إلى التغطية الاحترافية للأعراس والمناسبات العائلية والرسمية.',
    'إيماناً منا بأهمية التطور الرقمي وتسهيل خدماتنا، وفرنا منصة إلكترونية متكاملة تُمكّن زبائننا من الاطلاع على خدماتنا، طلب الاستفسارات، حجز المواعيد، إنشاء العقود إلكترونياً، وإتمام عمليات الدفع بكل سهولة وأمان.',
    'نعمل في Konica Vision وفق معايير احترافية تضمن الجودة العالية، احترام المواعيد، والاهتمام بأدق التفاصيل، لأننا نؤمن أن كل مشروع يستحق أن يُقدَّم بأفضل صورة ممكنة.',
    'سواء كنتم تبحثون عن توثيق ذكرى مميزة، إنتاج محتوى احترافي لعلامتكم التجارية، أو تغطية إعلامية متكاملة لمناسباتكم، فإن فريق Konica Vision يضع خبرته وإبداعه بين أيديكم لتحقيق أفضل النتائج.',
    'Konica Vision… رؤيتكم، نصنعها بإبداع ونوثقها باحتراف.'
  ]
};

const blobAnimation = `
  @keyframes blob {
    0% { transform: translate(0px, 0px) scale(1); }
    33% { transform: translate(30px, -50px) scale(1.1); }
    66% { transform: translate(-20px, 20px) scale(0.9); }
    100% { transform: translate(0px, 0px) scale(1); }
  }
  .animate-blob { animation: blob 7s infinite; }
  .animation-delay-2000 { animation-delay: 2s; }
  .animation-delay-4000 { animation-delay: 4s; }
  .animation-delay-6000 { animation-delay: 6s; }
`;

export default function AboutPage() {
  const [lang, setLang] = useState<'fr' | 'ar'>('fr');

  useEffect(() => {
    const savedLang = localStorage.getItem('lang') as 'fr' | 'ar';
    if (savedLang) setLang(savedLang);
    const handleSync = () => {
      const l = localStorage.getItem('lang') as 'fr' | 'ar';
      if (l) setLang(l);
    };
    window.addEventListener('languageChange', handleSync);
    return () => window.removeEventListener('languageChange', handleSync);
  }, []);

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = blobAnimation;
    document.head.appendChild(style);
    return () => { document.head.removeChild(style); };
  }, []);

  const content = lang === 'ar' ? arContent : frContent;

  return (
    <div className="bg-white" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Header with Logo */}
      <header className="relative pt-0 pb-6 px-4">
        <div className="absolute top-0 left-0 w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 lg:w-[28rem] lg:h-[28rem] overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full">
            <div className="absolute top-0 left-0 w-full h-full bg-red-700" style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }} />
            <div className="absolute top-0 left-0 w-full h-full bg-white p-1" style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)', zIndex: 99999 }}>
              <Image src="/konica home page/the top left2.jpg" alt="Corner decoration" fill className="object-cover" style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }} />
            </div>
          </div>
        </div>
        
        <div className="absolute top-0 right-0 w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 lg:w-80 lg:h-80 overflow-hidden">
          <div className="absolute top-0 right-0 w-full h-full">
            <div className="absolute top-0 right-1 w-full h-full bg-red-700" style={{ clipPath: 'circle(100% at 100% 0%)' }} />
            <div className="absolute top-0 right-0 w-full h-full bg-white p-1" style={{ clipPath: 'circle(100% at 100% 0%)', zIndex: 99999 }}>
              <Image src="/konica home page/the top right.jpg" alt="Corner decoration" fill className="object-cover" style={{ clipPath: 'circle(calc(100% - 4px) at 100% 0%)' }} />
            </div>
          </div>
        </div>

        <div className="relative z-10 flex flex-col items-center px-4">
          <Image src="/logo2.png" alt="KONICA VISION PRODUCTION" width={200} height={80} className="h-16 w-auto object-contain mb-2 sm:h-20 sm:mb-3" />
          <div className="flex items-center gap-2 sm:gap-4 mb-2">
            <div className="w-16 sm:w-24 h-0.5 bg-red-700"></div>
            <span className="text-red-700 font-bold tracking-wider text-xs sm:text-sm">PRODUCTION</span>
            <div className="w-16 sm:w-24 h-0.5 bg-red-700"></div>
          </div>
          <p className="text-xs text-gray-600 font-light tracking-wide hidden sm:block whitespace-pre-line" style={{ letterSpacing: '0.1em' }}>{frContent.subtitle}</p>
        </div>
      </header>

      <main className="relative z-10 px-6 py-4 max-w-7xl mx-auto bg-white">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold text-center mb-12">
              <span className="text-black">{content.title1}</span>{' '}
              <span className="text-red-700">{content.title2}</span>
            </h1>

            {/* About text */}
            <div className="space-y-6 mb-16">
              {content.paragraphs.map((paragraph, index) => (
                <p key={index} className="text-gray-700 leading-relaxed text-lg text-center">
                  {paragraph}
                </p>
              ))}
            </div>
            
            <div className="relative group">
              <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 p-8 overflow-hidden relative z-10">
                <div style={{ width: '100%', height: '600px', position: 'relative' }}>
                  <DotGrid dotSize={5} gap={15} baseColor="#E5E7EB" activeColor="#B91C1C" proximity={120} shockRadius={250} shockStrength={5} resistance={750} returnDuration={1.5} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}