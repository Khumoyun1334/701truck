import { forwardRef, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';

interface FieldShellProps {
  label: string;
  error?: string;
  hint?: string;
  icon?: ReactNode;
  children: ReactNode;
  htmlFor: string;
}

function FieldShell({ label, error, hint, icon, children, htmlFor }: FieldShellProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 block text-[13px] font-semibold text-white/85">
        {label}
      </label>
      <div
        className={`flex items-start gap-3 rounded-2xl border bg-surface px-4 transition focus-within:border-red/60 focus-within:bg-[#15171f] ${error ? 'border-red/70' : 'border-white/8'}`}
      >
        {icon && <span className="mt-[15px] text-muted">{icon}</span>}
        {children}
      </div>
      {error ? <p className="mt-1.5 text-xs font-medium text-red">{error}</p> : hint ? <p className="mt-1.5 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string; icon?: ReactNode; id: string };

export const TextField = forwardRef<HTMLInputElement, InputProps>(function TextField({ label, error, hint, icon, id, ...rest }, ref) {
  return (
    <FieldShell label={label} error={error} hint={hint} icon={icon} htmlFor={id}>
      <input
        ref={ref}
        id={id}
        aria-invalid={!!error}
        className="h-[52px] w-full bg-transparent text-[16px] font-medium text-white outline-none placeholder:text-white/30"
        {...rest}
      />
    </FieldShell>
  );
});

type AreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; hint?: string; icon?: ReactNode; id: string };

export function TextArea({ label, hint, icon, id, ...rest }: AreaProps) {
  return (
    <FieldShell label={label} hint={hint} icon={icon} htmlFor={id}>
      <textarea
        id={id}
        rows={3}
        className="w-full resize-none bg-transparent py-3.5 text-[16px] font-medium text-white outline-none placeholder:text-white/30"
        {...rest}
      />
    </FieldShell>
  );
}
