import React from "react";

const Loader = ({ fullScreen = false }) => {
  const content = (
    <div className="flex flex-col items-center justify-center space-y-4">
      <div className="relative flex items-center justify-center p-4">
        {/* Simple non-blinking logo */}
        <img
          src="/assets/logo-mark.svg"
          alt="Loading..."
          className="relative z-10 h-12 w-12"
          onError={(e) => {
            e.target.style.display = "none";
          }}
        />
        
        {/* Simple spinning CSS border ring around the logo */}
        <div className="w-16 h-16 border-2 border-transparent border-t-primary-500 border-r-primary-500/50 rounded-full animate-spin absolute z-0" />
      </div>
      <p className="text-sm font-medium text-primary-400 tracking-widest uppercase">
        Loading...
      </p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-[100] bg-background/90 backdrop-blur-md flex items-center justify-center">
        {content}
      </div>
    );
  }

  return content;
};

export default Loader;
