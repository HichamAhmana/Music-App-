import React from 'react';

export const Button = ({ children, variant, size, asChild, className = '', ...props }: React.PropsWithChildren<{ variant?: string; size?: string; asChild?: boolean; className?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>>) => (
  <button className={className} {...props}>
    {children}
  </button>
);

export default Button; 