import React from 'react';

const Logo = () => {
  return (
    <div className="logo" onClick={() => window.location.href = '/'}>
      <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTnSvvij3ooSCZWdTNVEp9Y0RPRjoFhVOJXTg&s" alt="Logo" height={40} />
    </div>
  );
};

export default Logo;
