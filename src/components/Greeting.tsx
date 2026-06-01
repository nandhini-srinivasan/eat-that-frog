import React from 'react';

interface GreetingProps {
  userName: string;
}

const Greeting: React.FC<GreetingProps> = ({ userName }) => {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="text-4xl font-semibold mt-8 animate-fade-in drop-shadow-md">
      {getGreeting()}, <span className="text-frog-primary decoration-frog-primary underline-offset-8">{userName || 'Friend'}</span>.
    </div>
  );
};

export default Greeting;
