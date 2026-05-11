import BrandFeatures from './BrandFeatures';

interface BrandIntroductionProps {
  isLoading?: boolean;
}

export default function BrandIntroduction({ isLoading = false }: BrandIntroductionProps) {
  return (
    <section className={`relative py-20 px-4 sm:px-6 lg:px-8 transition-all duration-1000 ${!isLoading ? 'translate-y-0 opacity-100' : 'translate-y-0 opacity-0'} bg-gradient-to-br from-[#003049] via-[#1a1a2e] to-[#0a0a0f]`}>
      <div className="max-w-6xl mx-auto text-center">
        <h2 className={`text-4xl md:text-5xl font-bold text-[#FDF0D5] mb-8 ${!isLoading ? 'animate-fade-in-up' : ''}`}>
          مرحباً بكم في <span className="bg-gradient-to-r from-[#669BBC] via-[#C1121F] to-[#003049] bg-clip-text text-transparent">KONICA</span>
        </h2>
        <p className={`text-xl text-[#669BBC]/90 mb-8 max-w-3xl mx-auto leading-relaxed ${!isLoading ? 'animate-fade-in-up animation-delay-200' : ''}`}>
          KONICA متخصصة في تصوير فوتوغرافي وفيديو للأعراس والفعاليات والمناسبات المختلفة. 
          نقدم لكم تجربة تصوير فريدة تجمع بين الاحترافية والإبداع، باستخدام أحدث التقنيات والمعدات 
          لضمان الحصول على ذكريات خالدة تبقى معكم إلى الأبد.
        </p>
        <p className={`text-2xl font-semibold text-[#FDF0D5] mb-12 ${!isLoading ? 'animate-fade-in-up animation-delay-400' : ''}`}>
          احجز معنا لتوثيق أفضل لحظاتك ✨
        </p>
        <BrandFeatures 
          features={[
            {
              icon: '📸',
              title: 'جودة عالية',
              description: 'نستخدم أحدث الكاميرات والمعدات لضمان أفضل جودة للصور والفيديو',
              image: 'quality'
            },
            {
              icon: '🎥',
              title: 'إبداع وفن',
              description: 'فريقنا من المحترفين يضيف لمسة فنية وإبداعية لكل لحظة',
              image: 'creative'
            },
            {
              icon: '⏰',
              title: 'تسليم في الوقت',
              description: 'نلتزم بمواعيد التسليم ونضمن جودة العمل في كل مرحلة',
              image: 'timely'
            }
          ]}
        />
      </div>
    </section>
  );
}
