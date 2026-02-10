import React from 'react';

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement> & { value?: string; onValueChange?: (v: string) => void; className?: string; asChild?: boolean }>((props, ref) => (
  <select ref={ref} className={props.className} {...props} />
));

Select.displayName = 'Select';

export const SelectContent = ({ children, value, className = '', ...props }: React.PropsWithChildren<{ value?: string; className?: string } & React.HTMLAttributes<HTMLDivElement>>) => (
  <div className={className} {...props}>{children}</div>
);

export const SelectItem = ({ children, value, className = '', ...props }: React.PropsWithChildren<{ value?: string; className?: string } & React.HTMLAttributes<HTMLDivElement>>) => (
  <div className={className} {...props}>{children}</div>
);

export const SelectTrigger = ({ children, value, className = '', asChild, ...props }: React.PropsWithChildren<{ value?: string; className?: string; asChild?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>>) => (
  <button className={className} {...props}>{children}</button>
);

export const SelectValue = ({ children, value, className = '', ...props }: React.PropsWithChildren<{ value?: string; className?: string } & React.HTMLAttributes<HTMLSpanElement>>) => (
  <span className={className} {...props}>{children}</span>
);

export default Select; 