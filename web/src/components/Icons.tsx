'use client';

// Interface icons come from Blink Icons (the icons-website project), "line" style:
//   node cli/bin.mjs add <name> --style line --react
// Messenger, Facebook and the logo's sparkle and asterisk are drawn here.
const make = (paths) =>
    function Icon({ className = 'size-5', title, ...rest }: any) {
        return (
            <svg viewBox="0 0 24 24" className={className} aria-hidden={title ? undefined : 'true'} role={title ? 'img' : undefined} {...rest}>
                {title && <title>{title}</title>}
                {paths}
            </svg>
        );
    };

export const BagIcon = make(<><path d="M5 8h14l-1 11.2a2 2 0 0 1-2 1.8H8a2 2 0 0 1-2-1.8ZM9 8V6.5a3 3 0 0 1 6 0V8M9.5 12a2.5 2.5 0 0 0 5 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></>);
export const SearchIcon = make(<><g transform="matrix(1.06 0 0 1.06 -0.72 -0.72)"><path d="M4.5 11a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0ZM16 16l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8867924528301885" strokeLinecap="round" strokeLinejoin="round"/></g></>);
export const PhoneIcon = make(<><g transform="matrix(1.06 0 0 1.06 -0.72 -0.72)"><path d="M5.5 3.5h3l1.5 4.5-2.2 1.4a11 11 0 0 0 6.8 6.8l1.4-2.2 4.5 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 3.5 5.5a2 2 0 0 1 2-2Z" fill="none" stroke="currentColor" strokeWidth="1.8867924528301885" strokeLinecap="round" strokeLinejoin="round"/></g></>);
export const MailIcon = make(<><path d="M6 5h12a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3ZM7 9.5l5 3.5 5-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></>);
export const PinIcon = make(<><path d="M12 21.5s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12ZM9.5 9.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></>);
export const ClockIcon = make(<><path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0ZM12 7v5M12 12l3 2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></>);
export const CloseIcon = make(<><g transform="matrix(1.15 0 0 1.15 -1.8 -1.8)"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="1.7391304347826089" strokeLinecap="round" strokeLinejoin="round"/></g></>);
export const MenuIcon = make(<><g transform="matrix(1.13 0 0 1.13 -1.56 -1.56)"><path d="M4 7h16M4 12h16M4 17h10" fill="none" stroke="currentColor" strokeWidth="1.7699115044247788" strokeLinecap="round" strokeLinejoin="round"/></g></>);
export const PlusIcon = make(<><g transform="matrix(1.15 0 0 1.15 -1.8 -1.8)"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="1.7391304347826089" strokeLinecap="round" strokeLinejoin="round"/></g></>);
export const UserIcon = make(<><g transform="matrix(1.06 0 0 1.06 -0.72 -0.72)"><path d="M8 8a4 4 0 1 0 8 0a4 4 0 1 0 -8 0ZM4.5 20.5c0-3.6 3.4-6 7.5-6s7.5 2.4 7.5 6Z" fill="none" stroke="currentColor" strokeWidth="1.8867924528301885" strokeLinecap="round" strokeLinejoin="round"/></g></>);
export const MinusIcon = make(<><g transform="matrix(1.15 0 0 1.15 -1.8 -1.8)"><path d="M5 12h14" fill="none" stroke="currentColor" strokeWidth="1.7391304347826089" strokeLinecap="round" strokeLinejoin="round"/></g></>);
export const ArrowIcon = make(<><g transform="matrix(1.13 0 0 1.13 -1.56 -1.56)"><path d="M4 12h16M14 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.7699115044247788" strokeLinecap="round" strokeLinejoin="round"/></g></>);
export const BackIcon = make(<><g transform="matrix(1.13 0 0 1.13 -1.56 -1.56)"><path d="M20 12H4M10 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="1.7699115044247788" strokeLinecap="round" strokeLinejoin="round"/></g></>);
export const CheckIcon = make(<><g transform="matrix(1.15 0 0 1.15 -1.8 -1.8)"><path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" strokeWidth="1.7391304347826089" strokeLinecap="round" strokeLinejoin="round"/></g></>);
export const CopyIcon = make(<><g transform="matrix(1.06 0 0 1.06 -0.72 -0.72)"><path d="M11 8.5h7a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1 -2.5 2.5h-7a2.5 2.5 0 0 1 -2.5 -2.5v-7a2.5 2.5 0 0 1 2.5 -2.5ZM15.5 8.5V6a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5" fill="none" stroke="currentColor" strokeWidth="1.8867924528301885" strokeLinecap="round" strokeLinejoin="round"/></g></>);
export const TrashIcon = make(<><path d="M5.5 7h13l-1 12.2a2 2 0 0 1-2 1.8h-7a2 2 0 0 1-2-1.8ZM3.5 7h17M9 7V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v2M10 11v6M14 11v6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></>);
export const PrintIcon = make(<><path d="M5.5 9h13a2.5 2.5 0 0 1 2.5 2.5v3.5a2.5 2.5 0 0 1 -2.5 2.5h-13a2.5 2.5 0 0 1 -2.5 -2.5v-3.5a2.5 2.5 0 0 1 2.5 -2.5ZM7 9V3.5h10V9M7 17.5V21h10v-3.5M7.5 14.5h9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M16.15 12.5a.35 .35 0 1 0 .7 0a.35 .35 0 1 0 -.7 0Z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></>);
export const StoreIcon = make(<><g transform="matrix(1.06 0 0 1.06 -0.72 -0.72)"><path d="M3.5 8.5 5 4h14l1.5 4.5a2.5 2.5 0 0 1-4.3 1.8 2.6 2.6 0 0 1-4.2 0 2.6 2.6 0 0 1-4.2 0A2.5 2.5 0 0 1 3.5 8.5ZM5 12v6.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V12M10 20.5v-4a2 2 0 0 1 4 0v4" fill="none" stroke="currentColor" strokeWidth="1.8867924528301885" strokeLinecap="round" strokeLinejoin="round"/></g></>);
export const CameraIcon = make(<><path d="M3 9a2.5 2.5 0 0 1 2.5-2.5h2L9 4h6l1.5 2.5h2A2.5 2.5 0 0 1 21 9v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5ZM8.5 13a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></>);
export const DownloadIcon = make(<><g transform="matrix(1.13 0 0 1.13 -1.56 -1.56)"><path d="M12 4v11M7.5 10.5l4.5 4.5 4.5-4.5M4.5 20h15" fill="none" stroke="currentColor" strokeWidth="1.7699115044247788" strokeLinecap="round" strokeLinejoin="round"/></g></>);
export const MessengerIcon = make(<path fill="currentColor" d="M12 3c-5 0-9 3.7-9 8.4 0 2.6 1.3 5 3.4 6.5V21l3.1-1.7c.8.2 1.6.3 2.5.3 5 0 9-3.7 9-8.4S17 3 12 3Zm.9 11.3-2.3-2.4-4.5 2.5 4.9-5.2 2.4 2.4 4.4-2.5-4.9 5.2Z" />);
export const FacebookIcon = make(<path fill="currentColor" d="M13.5 21v-7.5H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21h2.9Z" />);

export function Sparkle({ className = 'size-8', color = '#038bcd' }: any) {
    return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
            <path d="M20 2c1.2 9.5 4 15.5 18 18-14 2.5-16.8 8.5-18 18-1.2-9.5-4-15.5-18-18C16 17.5 18.8 11.5 20 2Z" fill={color} stroke="#05413f" strokeWidth="2" strokeLinejoin="round" />
        </svg>
    );
}

/** The logo's red asterisk. */
export function Asterisk({ className = 'size-8', color = '#e3222a' }: any) {
    const arm = 'M17 3h6l-1 13h-4L17 3Z';
    return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
            {[0, 60, 120, 180, 240, 300].map((r) => (
                <path key={r} d={arm} transform={`rotate(${r} 20 20)`} fill={color} stroke="#05413f" strokeWidth="1.6" strokeLinejoin="round" />
            ))}
            <circle cx="20" cy="20" r="5" fill={color} />
        </svg>
    );
}
