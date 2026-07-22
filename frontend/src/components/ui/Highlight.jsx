import React, { useEffect, useState } from 'react';

export const Highlight = ({ trigger, children }) => {
  const [isHighlighted, setIsHighlighted] = useState(false);

  useEffect(() => {
    if (trigger) {
      setIsHighlighted(true);
      const timer = setTimeout(() => setIsHighlighted(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [trigger]);

  return (
    <span className={`transition-colors duration-300 ${isHighlighted ? 'bg-amber-200 text-amber-900 rounded px-1' : ''}`}>
      {children}
    </span>
  );
};
