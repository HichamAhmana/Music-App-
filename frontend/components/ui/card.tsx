import React from 'react';

export const Card = ({ children, ...props }: React.PropsWithChildren<React.HTMLAttributes<HTMLDivElement>>) => (
  <div style={{ borderRadius: 8, background: '#232323', padding: 16, boxShadow: '0 2px 8px #0002' }} {...props}>
    {children}
  </div>
);

export const CardHeader = ({ children, ...props }: React.PropsWithChildren<React.HTMLAttributes<HTMLDivElement>>) => (
  <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 18 }} {...props}>{children}</div>
);

export const CardContent = ({ children, ...props }: React.PropsWithChildren<React.HTMLAttributes<HTMLDivElement>>) => (
  <div style={{ marginBottom: 8 }} {...props}>{children}</div>
);

export const CardTitle = ({ children, ...props }: React.PropsWithChildren<React.HTMLAttributes<HTMLDivElement>>) => (
  <div style={{ fontWeight: 700, fontSize: 16 }} {...props}>{children}</div>
);

export const CardDescription = ({ children, ...props }: React.PropsWithChildren<React.HTMLAttributes<HTMLDivElement>>) => (
  <div style={{ color: '#aaa', fontSize: 14 }} {...props}>{children}</div>
);

export default Card; 