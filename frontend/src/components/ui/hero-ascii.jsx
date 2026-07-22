'use client';

import React, { useEffect } from 'react';
import { Shield, ClipboardCheck, ArrowDown, Activity } from 'lucide-react';

export default function HeroAscii({ onExploreClick, onConsoleClick }) {
  useEffect(() => {
    const embedScript = document.createElement('script');
    embedScript.type = 'text/javascript';
    embedScript.textContent = `
      !function(){
        if(!window.UnicornStudio){
          window.UnicornStudio={isInitialized:!1};
          var i=document.createElement("script");
          i.src="https://cdn.jsdelivr.net/gh/hiunicornstudio/unicornstudio.js@v1.4.33/dist/unicornStudio.umd.js";
          i.onload=function(){
            window.UnicornStudio.isInitialized||(UnicornStudio.init(),window.UnicornStudio.isInitialized=!0)
          };
          (document.head || document.body).appendChild(i)
        }
      }();
    `;
    document.head.appendChild(embedScript);

    // Add CSS to hide branding elements and crop canvas
    const style = document.createElement('style');
    style.id = 'hero-ascii-styles';
    style.textContent = `
      [data-us-project] {
        position: relative !important;
        overflow: hidden !important;
      }
      
      [data-us-project] canvas {
        clip-path: inset(0 0 10% 0) !important;
      }
      
      [data-us-project] * {
        pointer-events: none !important;
      }
      [data-us-project] a[href*="unicorn"],
      [data-us-project] button[title*="unicorn"],
      [data-us-project] div[title*="Made with"],
      [data-us-project] .unicorn-brand,
      [data-us-project] [class*="brand"],
      [data-us-project] [class*="credit"],
      [data-us-project] [class*="watermark"] {
        display: none !important;
        visibility: hidden !important;
        opacity: 0 !important;
        position: absolute !important;
        left: -9999px !important;
        top: -9999px !important;
      }

      .dither-pattern {
        background-image: 
          repeating-linear-gradient(0deg, transparent 0px, transparent 1px, white 1px, white 2px),
          repeating-linear-gradient(90deg, transparent 0px, transparent 1px, white 1px, white 2px);
        background-size: 3px 3px;
      }
      
      .stars-bg {
        background-image: 
          radial-gradient(1px 1px at 20% 30%, white, transparent),
          radial-gradient(1px 1px at 60% 70%, white, transparent),
          radial-gradient(1px 1px at 50% 50%, white, transparent),
          radial-gradient(1px 1px at 80% 10%, white, transparent),
          radial-gradient(1px 1px at 90% 60%, white, transparent),
          radial-gradient(1px 1px at 33% 80%, white, transparent),
          radial-gradient(1px 1px at 15% 60%, white, transparent),
          radial-gradient(1px 1px at 70% 40%, white, transparent);
        background-size: 200% 200%, 180% 180%, 250% 250%, 220% 220%, 190% 190%, 240% 240%, 210% 210%, 230% 230%;
        background-position: 0% 0%, 40% 40%, 60% 60%, 20% 20%, 80% 80%, 30% 30%, 70% 70%, 50% 50%;
        opacity: 0.3;
      }
    `;
    document.head.appendChild(style);

    // Function to aggressively hide branding
    const hideBranding = () => {
      const projectDiv = document.querySelector('[data-us-project]');
      if (projectDiv) {
        const allElements = projectDiv.querySelectorAll('*');
        allElements.forEach(el => {
          const text = (el.textContent || '').toLowerCase();
          if (text.includes('made with') || text.includes('unicorn')) {
            el.remove();
          }
        });
      }
    };

    hideBranding();
    const interval = setInterval(hideBranding, 100);
    const timeout1 = setTimeout(hideBranding, 1000);
    const timeout3 = setTimeout(hideBranding, 3000);
    const timeout5 = setTimeout(hideBranding, 5000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout1);
      clearTimeout(timeout3);
      clearTimeout(timeout5);
      if (document.head.contains(embedScript)) document.head.removeChild(embedScript);
      if (document.head.contains(style)) document.head.removeChild(style);
    };
  }, []);

  const handleScroll = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <main className="relative min-h-[85vh] lg:min-h-[90vh] overflow-hidden bg-black rounded-2xl border border-white/20 shadow-2xl mb-8">
      {/* Vitruvian man animation embed - hidden on mobile */}
      <div className="absolute inset-0 w-full h-full hidden lg:block opacity-75">
        <div 
          data-us-project="whwOGlfJ5Rz2rHaEUgHl" 
          style={{ width: '100%', height: '100%', minHeight: '85vh' }}
        />
      </div>

      {/* Mobile stars background */}
      <div className="absolute inset-0 w-full h-full lg:hidden stars-bg"></div>

      {/* Top Header */}
      <div className="absolute top-0 left-0 right-0 z-20 border-b border-white/20 bg-black/40 backdrop-blur-md">
        <div className="container mx-auto px-4 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 lg:gap-4">
            <div className="flex items-center gap-2 font-mono text-white text-lg lg:text-xl font-bold tracking-widest italic transform -skew-x-12">
              <Shield className="h-5 w-5 text-amber-400" />
              PATHSENTINEL
            </div>
            <div className="h-3 lg:h-4 w-px bg-white/40"></div>
            <span className="text-white/70 text-[9px] lg:text-[11px] font-mono tracking-wider">MUMBAI DC-1 // 30MW TIER III</span>
          </div>
          
          <div className="hidden lg:flex items-center gap-4 text-[10px] font-mono text-white/70">
            <span className="flex items-center gap-1.5 text-amber-400">
              <Activity size={12} className="animate-pulse" /> FASTAPI : 8000 LIVE
            </span>
            <div className="w-1 h-1 bg-white/40 rounded-full"></div>
            <span>LAT: 19.0760° N</span>
            <div className="w-1 h-1 bg-white/40 rounded-full"></div>
            <span>LONG: 72.8777° E</span>
          </div>
        </div>
      </div>

      {/* Corner Frame Accents */}
      <div className="absolute top-0 left-0 w-8 h-8 lg:w-12 lg:h-12 border-t-2 border-l-2 border-amber-400/60 z-20"></div>
      <div className="absolute top-0 right-0 w-8 h-8 lg:w-12 lg:h-12 border-t-2 border-r-2 border-amber-400/60 z-20"></div>
      <div className="absolute left-0 w-8 h-8 lg:w-12 lg:h-12 border-b-2 border-l-2 border-amber-400/60 z-20" style={{ bottom: '4rem' }}></div>
      <div className="absolute right-0 w-8 h-8 lg:w-12 lg:h-12 border-b-2 border-r-2 border-amber-400/60 z-20" style={{ bottom: '4rem' }}></div>

      <div className="relative z-10 flex min-h-[80vh] items-center pt-14 lg:pt-0">
        <div className="container mx-auto px-6 lg:px-16 lg:ml-[8%]">
          <div className="max-w-xl relative">
            {/* Top decorative line */}
            <div className="flex items-center gap-2 mb-3 opacity-80">
              <div className="w-8 h-px bg-amber-400"></div>
              <span className="text-amber-400 text-[10px] font-mono tracking-widest font-bold">MODULE A + B + C</span>
              <div className="flex-1 h-px bg-white/30"></div>
            </div>

            {/* Title with dithered accent */}
            <div className="relative">
              <div className="hidden lg:block absolute -left-3 top-0 bottom-0 w-1 dither-pattern opacity-60"></div>
              <h1 className="text-3xl lg:text-5xl font-bold text-white mb-3 lg:mb-4 leading-tight font-mono tracking-wider">
                PATHSENTINEL
                <span className="block text-amber-400 mt-1 lg:mt-2 text-xl lg:text-3xl font-light tracking-widest opacity-95">
                  SCHEDULE RISK & QA COPILOT
                </span>
              </h1>
            </div>

            {/* Decorative dots pattern - desktop only */}
            <div className="hidden lg:flex gap-1 mb-4 opacity-40">
              {Array.from({ length: 40 }).map((_, i) => (
                <div key={i} className="w-0.5 h-0.5 bg-amber-400 rounded-full"></div>
              ))}
            </div>

            {/* Description */}
            <div className="relative mb-6">
              <p className="text-xs lg:text-sm text-gray-300 leading-relaxed font-mono opacity-90">
                Where Critical Path Method meets Multi-Agent AI — Autonomous Data Center Schedule Risk Engine & Real-Time Commissioning QA Copilot.
              </p>
              
              {/* Technical corner accent - desktop only */}
              <div className="hidden lg:block absolute -right-4 top-1/2 w-3 h-3 border border-amber-400 opacity-50" style={{ transform: 'translateY(-50%)' }}>
                <div className="absolute top-1/2 left-1/2 w-1 h-1 bg-amber-400" style={{ transform: 'translate(-50%, -50%)' }}></div>
              </div>
            </div>

            {/* Buttons with technical accents */}
            <div className="flex flex-col sm:flex-row gap-3 lg:gap-4">
              <button 
                onClick={() => (onExploreClick ? onExploreClick() : handleScroll('risk-engine'))}
                className="relative px-6 py-3 bg-amber-500 hover:bg-amber-400 text-black font-mono text-xs lg:text-sm font-bold tracking-wider transition-all duration-200 shadow-lg flex items-center justify-center gap-2 group cursor-pointer"
              >
                <Shield size={16} />
                LAUNCH COMMAND CENTER
                <ArrowDown size={14} className="group-hover:translate-y-0.5 transition-transform" />
              </button>
              
              <button 
                onClick={() => (onConsoleClick ? onConsoleClick() : handleScroll('commissioning-console'))}
                className="relative px-6 py-3 bg-transparent border border-white/60 hover:border-white text-white font-mono text-xs lg:text-sm font-semibold tracking-wider hover:bg-white/10 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
              >
                <ClipboardCheck size={16} className="text-amber-400" />
                EXECUTE QA TEST
              </button>
            </div>

            {/* Bottom technical notation - desktop only */}
            <div className="hidden lg:flex items-center gap-2 mt-6 opacity-60">
              <span className="text-amber-400 text-[10px] font-mono">∞</span>
              <div className="flex-1 h-px bg-white/40"></div>
              <span className="text-white text-[9px] font-mono tracking-widest">CPM.MATH :: AGENTS.ONLINE :: LLM.TIER2</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="absolute left-0 right-0 bottom-0 z-20 border-t border-white/20 bg-black/60 backdrop-blur-md">
        <div className="container mx-auto px-4 lg:px-8 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-3 lg:gap-6 text-[8px] lg:text-[10px] font-mono text-white/70">
            <span className="text-emerald-400 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              SYSTEM.ACTIVE
            </span>
            <div className="hidden lg:flex gap-1">
              {[8, 14, 6, 12, 16, 10, 18, 9].map((h, i) => (
                <div key={i} className="w-1 bg-amber-400/60" style={{ height: `${h}px` }}></div>
              ))}
            </div>
            <span>V1.0.0-PROTOTYPE</span>
          </div>
          
          <div className="flex items-center gap-2 lg:gap-4 text-[8px] lg:text-[10px] font-mono text-white/70">
            <span className="hidden lg:inline text-amber-400 font-medium">◐ REAL-TIME CPM RE-SYNTHESIS</span>
            <div className="flex gap-1">
              <div className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse"></div>
              <div className="w-1.5 h-1.5 bg-amber-400/60 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-1.5 h-1.5 bg-amber-400/30 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
            </div>
            <span className="hidden lg:inline">FRAME: ∞</span>
          </div>
        </div>
      </div>
    </main>
  );
}
