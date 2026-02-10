import React from 'react';

export const Avatar = ({ src, alt, size = 40, ...props }: { src?: string; alt?: string; size?: number } & React.HTMLAttributes<HTMLDivElement>) => (
  <div style={{ width: size, height: size, borderRadius: '50%', overflow: 'hidden', background: '#333', display: 'inline-block' }} {...props}>
    {src ? <img src={src} alt={alt} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
  </div>
);

export const AvatarImage = ({ src, alt, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) => (
  <img src={src} alt={alt} style={{ width: '100%', height: '100%', objectFit: 'cover' }} {...props} />
);

export const AvatarFallback = ({ children, ...props }: React.PropsWithChildren<React.HTMLAttributes<HTMLDivElement>>) => (
  <div style={{ width: '100%', height: '100%', background: '#555', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }} {...props}>{children}</div>
);

export default Avatar; 