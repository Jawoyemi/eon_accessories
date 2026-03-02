import { useState, useEffect } from 'react';
import { MessageCircle, X } from 'lucide-react';

const WhatsAppButton = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    const dismissed = sessionStorage.getItem('whatsapp_dismissed');
    if (dismissed === 'true') {
      setIsDismissed(true);
    } else {
      // Show with a slight delay for better UX
      const timer = setTimeout(() => setIsVisible(true), 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleDismiss = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDismissed(true);
    sessionStorage.setItem('whatsapp_dismissed', 'true');
  };

  if (isDismissed) return null;

  const phoneNumber = "2347032613369";
  const message = "Hello! I'm interested in your products at Eon Accessories.";
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 transition-all duration-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
      {/* Dismiss Button */}
      <button 
        onClick={handleDismiss}
        className="absolute -top-2 -left-2 w-6 h-6 bg-gray-100 dark:bg-gray-800 rounded-full shadow-md flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors z-[60]"
        aria-label="Dismiss chat"
      >
        <X className="w-3 h-3" />
      </button>

      {/* Label (Desktop only) */}
      <div className="hidden md:flex bg-white dark:bg-gray-800 px-4 py-2 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 pointer-events-none transition-all duration-300">
        <p className="text-xs font-semibold text-gray-800 dark:text-white whitespace-nowrap">Chat with us</p>
      </div>

      {/* Main Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-12 h-12 md:w-14 md:h-14 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95"
        aria-label="Contact support on WhatsApp"
      >
        <MessageCircle className="w-6 h-6 md:w-7 md:h-7 fill-current" />
      </a>
    </div>
  );
};

export default WhatsAppButton;
