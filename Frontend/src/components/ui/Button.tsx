import React from 'react';
import type { ButtonHTMLAttributes } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'accent' | 'danger' | 'ghost';
    size?: 'sm' | 'md' | 'lg' | 'icon';
    isLoading?: boolean;
    fullWidth?: boolean;
}

const Button: React.FC<ButtonProps> = ({
    children,
    variant = 'primary',
    size = 'md',
    isLoading = false,
    fullWidth = false,
    className = '',
    disabled,
    ...props
}) => {
    const baseClasses = 'inline-flex items-center justify-center font-black uppercase tracking-widest transition-all rounded-full outline-none focus:ring-4 disabled:opacity-50 disabled:cursor-not-allowed';

    const variants = {
        primary: 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-xl shadow-primary/20 hover:shadow-primary/40 focus:ring-primary/20',
        secondary: 'bg-surface text-foreground border-2 border-border hover:border-primary/50 hover:bg-accent/50 focus:ring-primary/10',
        accent: 'bg-accent text-accent-foreground hover:bg-accent/80 focus:ring-accent/20',
        danger: 'bg-red-500 text-white hover:bg-red-600 shadow-xl shadow-red-500/20 focus:ring-red-500/20',
        ghost: 'bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground focus:ring-accent/20',
    };

    const sizes = {
        sm: 'py-2 px-4 text-[10px]',
        md: 'py-4 px-6 text-xs',
        lg: 'py-5 px-8 text-sm',
        icon: 'p-4',
    };

    const classes = [
        baseClasses,
        variants[variant],
        sizes[size],
        fullWidth ? 'w-full flex' : '',
        className
    ].filter(Boolean).join(' ');

    return (
        <button
            className={classes}
            disabled={isLoading || disabled}
            {...props}
        >
            {isLoading && (
                <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            )}
            {children}
        </button>
    );
};

export default Button;
