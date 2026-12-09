// Class names and ARIA attributes shared by the inputs of the forms.

/** Attributes that connect an input with its error text. */
export function errorProps(id: string, message?: string, hintId?: string) {
  const describedBy = [hintId, message ? `${id}-error` : undefined].filter(Boolean).join(' ');
  return {
    ...(message ? { 'aria-invalid': true } : {}),
    ...(describedBy ? { 'aria-describedby': describedBy } : {}),
  };
}

export function inputClass(hasError: boolean) {
  return `glass-input w-full rounded-md p-3 text-gray-900 placeholder-gray-500 border-0 focus:outline-none focus:ring-2 focus:ring-indigo-400 ${
    hasError ? 'ring-2 ring-red-500' : ''
  }`;
}
