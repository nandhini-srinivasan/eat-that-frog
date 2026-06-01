import React from 'react';
import { getDailyQuote } from '../utils/quotes';

/**
 * A subtle daily-rotating quote shown on the dashboard, under the greeting.
 * The quote is stable for the whole day and changes automatically each day.
 */
const QuoteBanner: React.FC = () => {
  const quote = getDailyQuote();
  return (
    <div className="max-w-2xl mx-auto text-center mt-4 animate-fade-in">
      <p className="text-white/60 italic text-base md:text-lg leading-relaxed">
        “{quote.text}”
      </p>
      <p className="text-white/30 text-xs uppercase tracking-[0.25em] font-bold mt-2">
        — {quote.author}
      </p>
    </div>
  );
};

export default QuoteBanner;
