import React from 'react';

export const Tabs = ({ children, value, onValueChange, className = '', ...props }: React.PropsWithChildren<{ value?: string; onValueChange?: (v: string) => void; className?: string } & React.HTMLAttributes<HTMLDivElement>>) => (
  <div className={className} {...props}>{children}</div>
);

export const TabsList = ({ children, value, className = '', ...props }: React.PropsWithChildren<{ value?: string; className?: string } & React.HTMLAttributes<HTMLDivElement>>) => (
  <div className={className} {...props}>{children}</div>
);

export const TabsTrigger = ({ children, value, className = '', ...props }: React.PropsWithChildren<{ value?: string; className?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>>) => (
  <button className={className} {...props}>{children}</button>
);

export const TabsContent = ({ children, value, className = '', ...props }: React.PropsWithChildren<{ value?: string; className?: string } & React.HTMLAttributes<HTMLDivElement>>) => (
  <div className={className} {...props}>{children}</div>
);

export default Tabs; 