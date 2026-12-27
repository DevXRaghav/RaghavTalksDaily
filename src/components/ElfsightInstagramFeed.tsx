import { useEffect } from 'react';

const ELFSIGHT_SCRIPT_SRC = 'https://elfsightcdn.com/platform.js';
const ELFSIGHT_APP_CLASS = 'elfsight-app-9ee95467-0081-4e16-8716-32589007c252';

export function ElfsightInstagramFeed() {
  useEffect(() => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${ELFSIGHT_SCRIPT_SRC}"]`
    );
    if (!existingScript) {
      const script = document.createElement('script');
      script.src = ELFSIGHT_SCRIPT_SRC;
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  return (
    <div className="bg-white border-[3px] border-[#0A0A0A] brutal-shadow p-4 sm:p-6 min-h-[320px] overflow-hidden">
      <div className={ELFSIGHT_APP_CLASS} data-elfsight-app-lazy="" />
    </div>
  );
}
