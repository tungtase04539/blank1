'use client';

import { useEffect, useState, useCallback } from 'react';

interface FacebookBrowserEscapeProps {
  targetUrl?: string; // URL sẽ mở trong browser ngoài, default = current URL
}

export default function FacebookBrowserEscape({ targetUrl }: FacebookBrowserEscapeProps) {
  const [showOverlay, setShowOverlay] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [attemptedRedirect, setAttemptedRedirect] = useState(false);

  // Detect Facebook In-App Browser
  const isFacebookBrowser = useCallback(() => {
    if (typeof window === 'undefined') return false;
    const ua = navigator.userAgent || navigator.vendor;
    return /FBAN|FBAV|FB_IAB|FB4A|FBIA|Facebook/i.test(ua);
  }, []);

  // Detect iOS
  const detectIOS = useCallback(() => {
    if (typeof window === 'undefined') return false;
    return /iPhone|iPad|iPod/i.test(navigator.userAgent);
  }, []);

  // Get current URL or target URL
  const getTargetUrl = useCallback(() => {
    return targetUrl || (typeof window !== 'undefined' ? window.location.href : '');
  }, [targetUrl]);

  // Attempt to open in external browser
  const attemptExternalBrowserOpen = useCallback(() => {
    const url = getTargetUrl();
    const iOS = detectIOS();
    
    if (iOS) {
      // iOS: Try Safari scheme
      try {
        // Method 1: x-safari scheme (works on some iOS versions)
        window.location.href = 'x-safari-' + url;
        return true;
      } catch (e) {
        console.log('x-safari scheme failed');
      }
      
      // Method 2: Try opening with _system target
      try {
        window.open(url, '_system');
        return true;
      } catch (e) {
        console.log('_system target failed');
      }
    } else {
      // Android: Try Chrome intent
      try {
        const urlWithoutProtocol = url.replace(/^https?:\/\//, '');
        const intentUrl = `intent://${urlWithoutProtocol}#Intent;scheme=https;package=com.android.chrome;end`;
        window.location.href = intentUrl;
        return true;
      } catch (e) {
        console.log('Chrome intent failed');
      }
      
      // Fallback: googlechrome:// scheme
      try {
        window.location.href = 'googlechrome://navigate?url=' + encodeURIComponent(url);
        return true;
      } catch (e) {
        console.log('googlechrome scheme failed');
      }
    }
    
    return false;
  }, [getTargetUrl, detectIOS]);

  // Copy URL to clipboard
  const handleCopyUrl = useCallback(async () => {
    const url = getTargetUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = url;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    }
  }, [getTargetUrl]);

  // Try "Open in Browser" button
  const handleOpenInBrowser = useCallback(() => {
    attemptExternalBrowserOpen();
    // Show instruction after a delay if redirect didn't work
    setTimeout(() => {
      setShowOverlay(true);
    }, 1500);
  }, [attemptExternalBrowserOpen]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const isFB = isFacebookBrowser();
    const iOS = detectIOS();
    
    setIsIOS(iOS);
    
    if (isFB && !attemptedRedirect) {
      setAttemptedRedirect(true);
      
      // Attempt automatic redirect first
      const success = attemptExternalBrowserOpen();
      
      // If scheme redirect doesn't work, show overlay after delay
      setTimeout(() => {
        // Check if we're still in the same page (redirect didn't work)
        if (document.hasFocus()) {
          setShowOverlay(true);
        }
      }, 2000);
    }
  }, [isFacebookBrowser, detectIOS, attemptExternalBrowserOpen, attemptedRedirect]);

  if (!showOverlay) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black/95 flex items-center justify-center p-6">
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-8 max-w-md w-full shadow-2xl border border-gray-700">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.477 2 2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879V14.89h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.989C18.343 21.129 22 16.99 22 12c0-5.523-4.477-10-10-10z"/>
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">
            Mở trong trình duyệt
          </h2>
          <p className="text-gray-400 text-sm">
            Để xem nội dung tốt hơn, vui lòng mở link trong trình duyệt
          </p>
        </div>

        {/* Try Open Button */}
        <button
          onClick={handleOpenInBrowser}
          className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-4 px-6 rounded-xl transition-all transform hover:scale-105 shadow-lg mb-4"
        >
          🚀 Thử mở trình duyệt
        </button>

        {/* Copy URL Button */}
        <button
          onClick={handleCopyUrl}
          className={`w-full font-bold py-4 px-6 rounded-xl transition-all transform hover:scale-105 shadow-lg mb-6 ${
            copySuccess 
              ? 'bg-green-500 text-white' 
              : 'bg-gray-700 hover:bg-gray-600 text-white'
          }`}
        >
          {copySuccess ? '✅ Đã copy link!' : '📋 Copy link'}
        </button>

        {/* Manual Instructions */}
        <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-600">
          <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
            <span className="text-yellow-400">📖</span>
            Hướng dẫn thủ công:
          </h3>
          
          <ol className="text-gray-300 text-sm space-y-3">
            <li className="flex items-start gap-3">
              <span className="bg-blue-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">1</span>
              <span>
                Nhấn vào biểu tượng <strong className="text-white">⋮</strong> (3 chấm) hoặc <strong className="text-white">⋯</strong> ở góc phải màn hình
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="bg-blue-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">2</span>
              <span>
                {isIOS ? (
                  <>Chọn <strong className="text-white">"Open in Safari"</strong> hoặc <strong className="text-white">"Mở trong Safari"</strong></>
                ) : (
                  <>Chọn <strong className="text-white">"Open in Chrome"</strong> hoặc <strong className="text-white">"Mở trong trình duyệt"</strong></>
                )}
              </span>
            </li>
          </ol>
        </div>

        {/* Skip Button */}
        <button
          onClick={() => setShowOverlay(false)}
          className="w-full mt-4 text-gray-400 hover:text-white text-sm py-2 transition-colors"
        >
          Bỏ qua, tiếp tục xem tại đây →
        </button>
      </div>
    </div>
  );
}
