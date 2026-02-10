import React from 'react';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>((props, ref) => (
  <input ref={ref} style={{ borderRadius: 6, padding: 8, border: '1px solid #444', background: '#181818', color: '#fff' }} {...props} />
));
 
Input.displayName = 'Input';
export default Input; 