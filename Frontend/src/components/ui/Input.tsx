import { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    icon?: LucideIcon;
    wrapperClassName?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(({
    label,
    error,
    icon: Icon,
    className = '',
    wrapperClassName = '',
    ...props
}, ref) => {
    return (
        <div className={`space-y-3 w-full ${wrapperClassName}`}>
            {label && (
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1 opacity-60 flex justify-between">
                    <span>{label}</span>
                </label>
            )}
            <div className="relative group">
                {Icon && (
                    <Icon className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors z-10" />
                )}
                <input
                    ref={ref}
                    className={`
                        w-full bg-accent/30 border border-border/50 
                        focus:border-primary/50 focus:ring-4 focus:ring-primary/5 
                        rounded-3xl py-5 pr-6 text-foreground outline-none transition-all 
                        font-black text-xs placeholder:text-muted-foreground/30 disabled:opacity-50
                        ${Icon ? 'pl-16' : 'pl-6'}
                        ${error ? 'border-red-500/50 focus:border-red-500/50 focus:ring-red-500/10' : ''}
                        ${className}
                    `}
                    {...props}
                />
            </div>
            {error && (
                <p className="text-red-500 text-[10px] font-black uppercase tracking-widest ml-1 animate-fade-in">
                    {error}
                </p>
            )}
        </div>
    );
});

Input.displayName = 'Input';

export default Input;
