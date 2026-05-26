import * as React from 'react';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        src?: string;
        'ios-src'?: string;
        alt?: string;
        'shadow-intensity'?: string;
        'camera-controls'?: boolean;
        'auto-rotate'?: boolean;
        ar?: boolean;
      };
    }
  }
}

export type Avatar = {
  id: string;
  name: string;
  imageUrl: string;
  voice: string;
};

export type BookState = {
  avatar: Avatar | null;
  currentPage: number;
};

