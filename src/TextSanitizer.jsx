import { useState } from 'react';
import './TextSanitizer.css';

const TextSanitizer = () => {
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false); // حالة لتحميل الترجمة

  const getStats = () => {
    const charCount = text.length;
    const wordCount = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
    const readingTime = Math.ceil(wordCount / 200); 

    return { charCount, wordCount, readingTime };
  };

  const cleanSpaces = () => {
    let cleaned = text
      .replace(/[ \t]+/g, ' ') 
      .replace(/^ +| +$/gm, '') 
      .replace(/\n{3,}/g, '\n\n'); 
    setText(cleaned);
  };

  const convertToArabicNumbers = () => {
    const englishNumbers = [/0/g, /1/g, /2/g, /3/g, /4/g, /5/g, /6/g, /7/g, /8/g, /9/g];
    const arabicNumbers = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    
    let cleaned = text;
    for (let i = 0; i < 10; i++) {
      cleaned = cleaned.replace(englishNumbers[i], arabicNumbers[i]);
    }
    setText(cleaned);
  };

  const convertToEnglishNumbers = () => {
    const arabicNumbers = [/٠/g, /١/g, /٢/g, /٣/g, /٤/g, /٥/g, /٦/g, /٧/g, /٨/g, /٩/g];
    const englishNumbers = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
    
    let cleaned = text;
    for (let i = 0; i < 10; i++) {
      cleaned = cleaned.replace(arabicNumbers[i], englishNumbers[i]);
    }
    setText(cleaned);
  };

  const fixPunctuation = () => {
    let cleaned = text
      .replace(/\s+([،.?!"'])/g, '$1')
      .replace(/([،.?!"'])(?=[^\s،.?!"'])/g, '$1 ');
    setText(cleaned);
  };

  const removeSymbolsAndDashes = () => {
    let cleaned = text
      .replace(/[-_+=*&^%$#@!~`(){}[\]|\\:;"'<>,./?~`÷×]/g, '')
      .replace(/[^\u0600-\u06FF\u0750-\u077F\u00A0-\u00FFa-zA-Z0-9\s،.؟!]/g, '');
    setText(cleaned);
  };

  // ميزة الترجمة الحقيقية الذكية الفورية
  const handleTranslate = async (targetLang) => {
    if (!text.trim()) return;
    
    setIsLoading(true);
    try {
      // نستخدم السيرفر المجاني المفتوح لترجمة جوجل
      const sourceLang = targetLang === 'en' ? 'ar' : 'en';
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
      
      const response = await fetch(url);
      const data = await response.json();
      
      // تجميع النص المترجم (حيث تقوم جوجل بتقسيم النصوص الكبيرة لصفوف)
      const translatedText = data[0].map(item => item[0]).join('');
      setText(translatedText);
    } catch (error) {
      console.error("خطأ في الترجمة:", error);
      alert("عذراً، حدث خطأ أثناء محاولة الترجمة. يرجى التحقق من اتصال الإنترنت.");
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (text.trim() !== '') {
      navigator.clipboard.writeText(text);
      alert('تم نسخ النص المعدّل بنجاح! 📋');
    }
  };

  const { charCount, wordCount, readingTime } = getStats();

  return (
    <div className="site-wrapper">
      <nav className="navbar">
        <div className="navbar-container">
          <div className="navbar-logo">
            <span>🛠️</span> مدقق ومترجم النص العربي
          </div>
          <ul className="navbar-links">
            <li><a href="#home" className="active">الرئيسية</a></li>
            <li><a href="#features">الميزات</a></li>
            <li><a href="#about">عن الموقع</a></li>
          </ul>
        </div>
      </nav>

      <main className="sanitizer-container">
        <h2>🛠️ منظم ومطهر النصوص العربية</h2>
        <p className="description">قومي بنسخ نصكِ هنا لتنظيف المسافات، تعديل الأرقام، الترجمة الفورية وضبط الترقيم بنقرة واحدة.</p>

        <div className="stats-panel">
          <div className="stat-item">الحروف: <span>{charCount}</span></div>
          <div className="stat-item">الكلمات: <span>{wordCount}</span></div>
          <div className="stat-item">وقت القراءة التقريبي: <span>{readingTime} دقيقة</span></div>
        </div>

        <div className="textarea-wrapper">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="أدخلي أو الصقي النص هنا (عربي أو إنجليزي)..."
            dir="auto" /* تم تعديلها لـ auto لتدعم اتجاه الكتابة حسب اللغة المكتوبة تلقائياً */
          />
          {isLoading && <div className="translation-loader">جاري الترجمة الآن... ⏳</div>}
        </div>

        <div className="buttons-grid">
          <button onClick={cleanSpaces} className="tool-btn">🧹 تنظيف المسافات الزائدة</button>
          <button onClick={fixPunctuation} className="tool-btn">✍️ ضبط علامات الترقيم</button>
          <button onClick={removeSymbolsAndDashes} className="tool-btn">🔗 إزالة الشرطات والرموز</button>
          <button onClick={convertToArabicNumbers} className="tool-btn">١️⃣ تحويل للأرقام العربية</button>
          <button onClick={convertToEnglishNumbers} className="tool-btn">1️⃣ تحويل للأرقام الإنجليزية</button>
          
          {/* أزرار الترجمة الحقيقية الجديدة */}
          <button onClick={() => handleTranslate('en')} className="tool-btn translate-btn" disabled={isLoading || !text}>
            🔤 ترجمة النص إلى الإنجليزية
          </button>
          <button onClick={() => handleTranslate('ar')} className="tool-btn translate-btn" disabled={isLoading || !text}>
            🕌 ترجمة النص إلى العربية
          </button>
          
          <button onClick={copyToClipboard} className="tool-btn copy-btn" disabled={!text || isLoading}>📋 نسخ النص المنظّف</button>
          <button onClick={() => setText('')} className="tool-btn clear-btn" disabled={!text || isLoading}>❌ تفريغ الصندوق</button>
        </div>
      </main>

      <footer className="site-footer">
        <p>جميع الحقوق محفوظة © {new Date().getFullYear()} - منصة مطهر ومترجم النصوص</p>
      </footer>
    </div>
  );
};

export default TextSanitizer;