'use client';

import { createContext, useContext, forwardRef, type HTMLAttributes } from 'react';
import type { FieldError, UseFormReturn, FieldValues, Path } from 'react-hook-form';
import { cn } from '@/lib/utils';

interface FormContextValue<T extends FieldValues> {
  form: UseFormReturn<T>;
}

const FormContext = createContext<FormContextValue<any> | null>(null);

function useFormContext<T extends FieldValues>() {
  const context = useContext(FormContext);
  if (!context) {
    throw new Error('Form component must be used within <Form>');
  }
  return context as FormContextValue<T>;
}

interface FormProps<T extends FieldValues> extends HTMLAttributes<HTMLFormElement> {
  form: UseFormReturn<T>;
  onSubmit: (data: T) => void;
}

export function Form<T extends FieldValues>({ form, onSubmit, className, children, ...props }: FormProps<T>) {
  return (
    <FormContext.Provider value={{ form }}>
      <form onSubmit={form.handleSubmit(onSubmit)} className={cn('space-y-6', className)} {...props}>
        {children}
      </form>
    </FormContext.Provider>
  );
}

interface FormFieldProps<T extends FieldValues> {
  name: Path<T>;
  label?: string;
  children: (props: { error?: FieldError; value: any; onChange: (...event: any[]) => void; onBlur: () => void }) => React.ReactNode;
}

export function FormField<T extends FieldValues>({ name, label, children }: FormFieldProps<T>) {
  const { form } = useFormContext<T>();
  const error = form.formState.errors[name] as FieldError | undefined;
  const value = form.watch(name);

  return (
    <div className="space-y-1.5">
      {children({
        error,
        value,
        onChange: (e) => form.setValue(name, e?.target?.value ?? e, { shouldValidate: true }),
        onBlur: () => form.trigger(name),
      })}
      {error && <p className="text-sm text-red-500">{error.message}</p>}
    </div>
  );
}

interface FormItemProps extends HTMLAttributes<HTMLDivElement> {}

export const FormItem = forwardRef<HTMLDivElement, FormItemProps>(({ className, ...props }, ref) => {
  return <div ref={ref} className={cn('space-y-1.5', className)} {...props} />;
});

FormItem.displayName = 'FormItem';

interface FormLabelProps extends HTMLAttributes<HTMLLabelElement> {
  htmlFor?: string;
}

export const FormLabel = forwardRef<HTMLLabelElement, FormLabelProps>(({ className, ...props }, ref) => {
  return (
    <label
      ref={ref}
      className={cn('block text-sm font-medium text-gray-700 dark:text-gray-300', className)}
      {...props}
    />
  );
});

FormLabel.displayName = 'FormLabel';

interface FormMessageProps extends HTMLAttributes<HTMLParagraphElement> {
  message?: string;
}

export const FormMessage = forwardRef<HTMLParagraphElement, FormMessageProps>(
  ({ className, message, children, ...props }, ref) => {
    if (!message && !children) return null;
    return (
      <p ref={ref} className={cn('text-sm text-red-500', className)} {...props}>
        {message || children}
      </p>
    );
  }
);

FormMessage.displayName = 'FormMessage';
