import React from 'react';

export const Badge = ({ children, variant, className = '', ...props }: React.PropsWithChildren<{ variant?: string; className?: string } & React.HTMLAttributes<HTMLSpanElement>>) => (
  <span className={`badge ${className}`} style={{ background: '#a259ff', color: '#fff', borderRadius: 12, padding: '2px 10px', fontSize: 12, fontWeight: 600, marginRight: 4 }} {...props}>
    {children}
  </span>
);

export default Badge; 