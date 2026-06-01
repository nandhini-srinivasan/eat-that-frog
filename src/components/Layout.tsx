import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  backgroundImage?: string;
}

const Layout: React.FC<LayoutProps> = ({ children, backgroundImage }) => {
  const bgStyle = backgroundImage 
    ? { backgroundImage: `url(${backgroundImage})` } 
    : { backgroundColor: '#1a1a1a' }; // Fallback dark gray

  return (
    <div 
      className="min-height-screen w-full bg-cover bg-center bg-no-repeat transition-all duration-500"
      style={bgStyle}
    >
      <div className="min-height-screen w-full bg-black/30 backdrop-blur-sm flex flex-col items-center justify-center p-8 text-white relative">
        {children}
      </div>
    </div>
  );
};

export default Layout;
