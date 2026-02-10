import React from 'react';

export const Dialog = ({ open, onOpenChange, onClose, children, ...props }: { open: boolean; onOpenChange?: (open: boolean) => void; onClose?: () => void; asChild?: boolean } & React.PropsWithChildren<React.HTMLAttributes<HTMLDivElement>>) => (
  open ? (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }} {...props}>
      <div style={{ background: '#232323', borderRadius: 8, padding: 24, minWidth: 320, minHeight: 120, position: 'relative' }}>
        {onClose && <button onClick={onClose} style={{ position: 'absolute', top: 8, right: 8, background: 'none', border: 'none', color: '#fff', fontSize: 20, cursor: 'pointer' }}>&times;</button>}
        {children}
      </div>
    </div>
  ) : null
);

export const DialogContent = ({ children, ...props }: React.PropsWithChildren<React.HTMLAttributes<HTMLDivElement>>) => (
  <div style={{ padding: 16 }} {...props}>{children}</div>
);

export const DialogHeader = ({ children, ...props }: React.PropsWithChildren<React.HTMLAttributes<HTMLDivElement>>) => (
  <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }} {...props}>{children}</div>
);

export const DialogTitle = ({ children, ...props }: React.PropsWithChildren<React.HTMLAttributes<HTMLDivElement>>) => (
  <div style={{ fontWeight: 700, fontSize: 16 }} {...props}>{children}</div>
);

export const DialogTrigger = ({ children, asChild, ...props }: React.PropsWithChildren<{ asChild?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>>) => (
  <button style={{ background: 'none', border: 'none', color: '#a259ff', fontWeight: 600, padding: '6px 12px', cursor: 'pointer' }} {...props}>{children}</button>
);

export default Dialog; 