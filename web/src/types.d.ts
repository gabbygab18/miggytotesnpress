import 'react';

declare module 'react' {
    // Custom properties in style={{ '--tilt': '1deg' }}.
    interface CSSProperties {
        [key: `--${string}`]: string | number | undefined;
    }
}
