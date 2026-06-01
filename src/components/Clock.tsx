import React, { useState, useEffect } from 'react';

const Clock: React.FC = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString([], { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <div className="flex flex-col items-center select-none">
      <h1 className="text-8xl font-bold tracking-tighter drop-shadow-lg">
        {formatTime(time).split(' ')[0]}
        <span className="text-4xl ml-2 font-medium opacity-80 uppercase">
          {formatTime(time).split(' ')[1]}
        </span>
      </h1>
      <p className="text-xl font-medium opacity-90 mt-2 tracking-wide uppercase">
        {formatDate(time)}
      </p>
    </div>
  );
};

export default Clock;
