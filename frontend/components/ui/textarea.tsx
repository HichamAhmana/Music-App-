import React from 'react';

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>((props, ref) => (
  <textarea ref={ref} style={{ borderRadius: 6, padding: 8, border: '1px solid #444', background: '#181818', color: '#fff', minHeight: 80 }} {...props} />
));
 
Textarea.displayName = 'Textarea';
export default Textarea; 