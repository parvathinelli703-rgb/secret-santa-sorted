import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'gold' | 'primary' | 'outline-light' | 'outline-dark' | 'berry' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

export function Button({
  variant = 'gold',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50';
  const sizes = {
    sm: 'px-4 py-2 text-xs',
    md: 'px-6 py-3 text-sm',
    lg: 'px-8 py-4 text-base',
  };
  const variants = {
    gold: 'bg-gold text-evergreen hover:bg-gold-soft shadow-sm active:scale-[0.98]',
    primary: 'bg-evergreen text-cream hover:bg-evergreen-soft active:scale-[0.98]',
    'outline-light':
      'border border-cream/30 text-cream hover:border-gold hover:text-gold bg-transparent',
    'outline-dark':
      'border border-evergreen/25 text-evergreen hover:border-evergreen bg-transparent',
    berry: 'bg-berry text-cream hover:bg-berry-soft active:scale-[0.98]',
    ghost: 'text-cream/80 hover:text-cream hover:bg-cream/5',
  };

  return (
    <button
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function CopyButton({
  text,
  label = 'Copy link',
  copiedLabel = 'Copied',
  variant = 'outline-dark',
  className = '',
}: {
  text: string;
  label?: string;
  copiedLabel?: string;
  variant?: ButtonProps['variant'];
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <Button
      type="button"
      variant={variant}
      size="sm"
      onClick={handleCopy}
      className={className}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copiedLabel}</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </Button>
  );
}

export function Badge({
  children,
  tone = 'neutral',
}: {
  children: ReactNode;
  tone?: 'gold' | 'berry' | 'pine' | 'neutral';
}) {
  const tones = {
    gold: 'bg-gold/20 text-gold-soft border border-gold/40',
    berry: 'bg-berry text-cream',
    pine: 'bg-evergreen text-cream',
    neutral: 'bg-evergreen/10 text-evergreen border border-evergreen/15',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function StarSealMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="2"
        y="2"
        width="28"
        height="28"
        rx="14"
        stroke="#C8A24A"
        strokeWidth="1.2"
      />
      <path
        d="M16 7L18.1 13.9L25 16L18.1 18.1L16 25L13.9 18.1L7 16L13.9 13.9L16 7Z"
        stroke="#F6F1E7"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="16" r="1.75" fill="#C8A24A" />
    </svg>
  );
}

export function ErrorBanner({
  message,
  tone = 'dark',
}: {
  message: string;
  tone?: 'dark' | 'light';
}) {
  if (tone === 'light') {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-berry/25 bg-berry-pale px-4 py-3 text-sm text-berry"
      >
        {message}
      </div>
    );
  }
  return (
    <div
      role="alert"
      className="rounded-2xl border border-berry/60 bg-berry/25 px-4 py-3 text-sm text-cream"
    >
      {message}
    </div>
  );
}
