"use client";

import { useState, useEffect } from "react";

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState<"forward" | "backward">("forward");

  const slides = [
    {
      id: 0,
      title: "🌱 AgroSense DZ",
      subtitle: "الزراعة بالذكاء الاصطناعي الميداني",
      subtitleFr: "L'Agriculture Intelligente en Algérie",
      bgGradient: "from-green-600 via-emerald-500 to-teal-500",
      icon: "🌾",
    },
    {
      id: 1,
      title: "🎯 الفكرة العامة",
      titleFr: "L'Idée Générale",
      content: [
        "مشروع جزائري يستخدم الذكاء الاصطناعي",
        "يساعد الفلاحين يفهموا الأرض والطقس والماء",
        "قرارات دقيقة لزيادة الإنتاج وتقليل الخسائر",
        "بدون الحاجة لخبرة متقدمة",
      ],
      bgGradient: "from-blue-600 via-cyan-500 to-sky-500",
      icon: "🎯",
    },
    {
      id: 2,
      title: "💡 وش يدير المشروع",
      titleFr: "Fonctionnalités",
      content: [
        "📊 جمع البيانات من حساسات في الأرض",
        "🛰️ تحليل صور الأقمار الصناعية والدرونز",
        "🌤️ توقعات الطقس الذكية",
        "📱 تقارير فورية للفلاح",
      ],
      bgGradient: "from-purple-600 via-violet-500 to-indigo-500",
      icon: "💡",
    },
    {
      id: 3,
      title: "🧠 الذكاء الاصطناعي",
      titleFr: "Intelligence Artificielle",
      content: [
        "تحليل البيانات الزمنية لتوقع الغلة",
        "تحليل الصور لتحديد صحة النبات",
        "خوارزميات تعلم آلي تتحسن مع الوقت",
        "نظام إنذار مبكر للمخاطر",
      ],
      bgGradient: "from-pink-600 via-rose-500 to-red-500",
      icon: "🧠",
    },
    {
      id: 4,
      title: "⚠️ نظام الإنذار المبكر",
      titleFr: "Système d'Alerte Précoce",
      content: [
        "🚨 إشعارات فورية للمخاطر",
        "💧 تنبيهات الجفاف والفيضانات",
        "🦠 كشف الأمراض النباتية مبكراً",
        "📲 إشعارات على الهاتف",
      ],
      bgGradient: "from-orange-600 via-amber-500 to-yellow-500",
      icon: "⚠️",
    },
    {
      id: 5,
      title: "📊 لوحة البيانات",
      titleFr: "Tableau de Bord",
      content: [
        "إحصائيات لحظة بلحظة",
        "متابعة المحاصيل والرطوبة",
        "تقارير الإنتاج المتوقع",
        "واجهة بسيطة ومفهومة",
      ],
      bgGradient: "from-teal-600 via-green-500 to-lime-500",
      icon: "📊",
    },
    {
      id: 6,
      title: "💰 الجانب الاقتصادي",
      titleFr: "Aspect Économique",
      content: [
        "تقليل التكاليف بنسبة كبيرة",
        "اشتراك رمزي: 1000 دج شهرياً",
        "زيادة الإنتاج والأرباح",
        "دعم من التعاونيات والدولة",
      ],
      bgGradient: "from-emerald-600 via-green-500 to-teal-500",
      icon: "💰",
    },
    {
      id: 7,
      title: "🧩 ما يميز المشروع",
      titleFr: "Points Distinctifs",
      content: [
        "بيانات محلية جزائرية 100%",
        "أجهزة محلية الصنع",
        "يعمل بدون إنترنت قوي",
        "واجهة بالعربية والدارجة",
      ],
      bgGradient: "from-indigo-600 via-blue-500 to-cyan-500",
      icon: "🧩",
    },
    {
      id: 8,
      title: "🕐 مدة الإنجاز",
      titleFr: "Durée de Réalisation",
      content: [
        "المرحلة الأولى: 3-4 أشهر (نموذج أولي)",
        "المرحلة الثانية: 6-8 أشهر (تطوير)",
        "الإطلاق الفعلي: سنة واحدة",
        "جاهز للتمويل والاحتضان",
      ],
      bgGradient: "from-violet-600 via-purple-500 to-fuchsia-500",
      icon: "🕐",
    },
    {
      id: 9,
      title: "🚀 المستقبل",
      titleFr: "L'Avenir",
      content: [
        "تحويل الزراعة الجزائرية",
        "دعم الأمن الغذائي الوطني",
        "توسع إلى دول المغرب العربي",
        "مشروع جزائري عالمي",
      ],
      bgGradient: "from-green-600 via-emerald-500 to-teal-500",
      icon: "🚀",
    },
  ];

  const nextSlide = () => {
    setDirection("forward");
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setDirection("backward");
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        nextSlide();
      } else if (e.key === "ArrowLeft") {
        prevSlide();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const slide = slides[currentSlide];

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4 overflow-hidden">
      {/* Background animated circles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-green-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      {/* Main slide container */}
      <div className="relative w-full max-w-6xl aspect-video">
        <div
          key={currentSlide}
          className={`absolute inset-0 bg-gradient-to-br ${slide.bgGradient} rounded-3xl shadow-2xl p-12 flex flex-col justify-center items-center text-white transition-all duration-700 ${
            direction === "forward"
              ? "animate-slideInRight"
              : "animate-slideInLeft"
          }`}
        >
          {/* Slide content */}
          <div className="text-center space-y-8 animate-fadeIn">
            {/* Icon */}
            <div className="text-8xl animate-bounce">{slide.icon}</div>

            {/* Title */}
            <h1 className="text-6xl font-bold drop-shadow-2xl animate-slideDown text-white">
              {slide.title}
            </h1>

            {/* Subtitle or French title */}
            {slide.subtitle && (
              <p className="text-3xl font-semibold animate-slideUp text-white drop-shadow-lg">
                {slide.subtitle}
              </p>
            )}
            {slide.subtitleFr && (
              <p className="text-2xl font-medium animate-slideUp text-white/95 drop-shadow-lg">
                {slide.subtitleFr}
              </p>
            )}
            {slide.titleFr && !slide.subtitle && (
              <p className="text-3xl font-semibold animate-slideUp text-white drop-shadow-lg">
                {slide.titleFr}
              </p>
            )}

            {/* Content list */}
            {slide.content && (
              <div className="space-y-4 text-right max-w-3xl mx-auto">
                {slide.content.map((item, index) => (
                  <div
                    key={index}
                    className="text-2xl font-semibold bg-white/30 backdrop-blur-md rounded-xl p-5 shadow-2xl animate-slideInRight text-white border border-white/20"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    {item}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Slide number indicator */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex gap-2">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setDirection(index > currentSlide ? "forward" : "backward");
                  setCurrentSlide(index);
                }}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  index === currentSlide
                    ? "bg-white w-8"
                    : "bg-white/40 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Navigation buttons */}
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white p-4 rounded-full transition-all duration-300 hover:scale-110"
        >
          <svg
            className="w-8 h-8"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>

        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white p-4 rounded-full transition-all duration-300 hover:scale-110"
        >
          <svg
            className="w-8 h-8"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      </div>

      {/* Instructions */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white/60 text-sm flex gap-6">
        <span>← → للتنقل بين الشرائح</span>
        <span>|</span>
        <span>Space للشريحة التالية</span>
      </div>
    </main>
  );
}
