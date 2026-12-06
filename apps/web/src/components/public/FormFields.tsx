'use client';

import { useState, type ComponentProps, type ReactNode } from 'react';
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';

export const fieldStyle =
  'min-h-12 w-full rounded-xl border border-slate-300 bg-[#f5f7fc] px-4 py-2.5 text-sm text-navy outline-none placeholder:text-slate-500 focus-visible:border-[#FF6A00] focus-visible:ring-2 focus-visible:ring-orange-200';
export const submitStyle =
  'min-h-12 rounded-xl bg-[#FF6A00] px-6 py-3 text-sm font-extrabold text-navy shadow-sm hover:bg-orange-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6A00]';
export const publicLinkStyle = 'font-bold text-[#a73d00] underline-offset-4 hover:underline';

export function FieldLabel({
  name,
  label,
  children,
}: {
  name: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={name} className="block text-sm font-bold text-navy">
        {label}
      </label>
      {children}
    </div>
  );
}

export function Field({
  label,
  name,
  type = 'text',
  ...props
}: ComponentProps<'input'> & { label: string; name: string }) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';
  const Icon = isPassword ? LockKeyhole : type === 'email' ? Mail : null;
  return (
    <FieldLabel name={name} label={label}>
      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden="true"
            size={17}
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-500"
          />
        )}
        <input
          {...props}
          id={name}
          name={name}
          type={isPassword && visible ? 'text' : type}
          className={fieldStyle + (Icon ? ' pl-11' : '') + (isPassword ? ' pr-12' : '')}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-slate-600 hover:text-navy"
          >
            {visible ? (
              <EyeOff size={18} aria-hidden="true" />
            ) : (
              <Eye size={18} aria-hidden="true" />
            )}
          </button>
        )}
      </div>
    </FieldLabel>
  );
}

export function SelectField({
  name,
  label,
  placeholder,
  options,
  required,
}: {
  name: string;
  label: string;
  placeholder: string;
  options: readonly string[];
  required?: boolean;
}) {
  return (
    <FieldLabel name={name} label={label}>
      <select id={name} name={name} className={fieldStyle} required={required} defaultValue="">
        <option value="" disabled={required}>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </FieldLabel>
  );
}

export function FormNotice({ message, error = false }: { message: string; error?: boolean }) {
  return (
    <p
      role={error ? 'alert' : 'status'}
      className={
        message
          ? `rounded-xl p-3 text-sm font-medium ${error ? 'bg-red-50 text-red-800' : 'bg-orange-50 text-navy'}`
          : undefined
      }
    >
      {message}
    </p>
  );
}
