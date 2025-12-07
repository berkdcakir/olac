'use client';
import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const FAQ = () => {
  const faqs = [
    {
      question: "OLAC bir cüzdan mı yoksa bir akıllı kontrat kütüphanesi mi?",
      answer: "OLAC bir cüzdan uygulaması değil; Sui üzerinde çalışan, roller, izinler, guardian'lar ve timelock'lar için modüler bir akıllı kontrat paketidir."
    },
    {
      question: "Sadece Sui üzerinde mi çalışıyor?",
      answer: "Evet. OLAC, Sui'nin nesne modeli ve Move 2024 edition özellikleri kullanılarak geliştirilmiştir. Diğer zincirler için ayrı adaptasyon gerektirir."
    },
    {
      question: "Kendi uygulamama entegrasyonu zor mu?",
      answer: "Hayır. Mevcut Move modüllerinizde, OLAC'in sağladığı fonksiyonları çağırarak roller, izinler ve guardian süreçlerini entegre edebilirsiniz."
    },
    {
      question: "Guardian'lar kim olabilir?",
      answer: "Guardian'lar, zincir üzerindeki herhangi bir adres olabilir: arkadaşlar, donanım cüzdanları, DAO multisig'leri veya kendi kontrol ettiğiniz güvenlik cüzdanları."
    },
    {
      question: "MVP aşamasında hangi özellikler aktif?",
      answer: "Registry, roles, permissions, guardians ve timelock çekirdek akışları aktif. MVP için temel admin arayüzü ve basit login sistemi ile birlikte geliyor."
    }
  ];

  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id="faq" className="py-24 bg-white dark:bg-slate-950">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
            Sık Sorulan Sorular
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div 
              key={index} 
              className="border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-900 overflow-hidden transition-all"
            >
              <button
                className="w-full flex justify-between items-center p-6 text-left focus:outline-none"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
              >
                <span className="font-semibold text-slate-900 dark:text-white pr-8">
                  {faq.question}
                </span>
                {openIndex === index ? (
                  <ChevronUp className="h-5 w-5 text-slate-500 flex-shrink-0" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-slate-500 flex-shrink-0" />
                )}
              </button>
              
              {openIndex === index && (
                <div className="px-6 pb-6 text-slate-600 dark:text-slate-400 leading-relaxed animate-in slide-in-from-top-2 duration-200">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;

