import React from 'react';

/**
 * Sets the "Term:" that opens a list item in bold, e.g.
 * "Número de Motivação: Representa…". Text without a short leading term is
 * returned unchanged.
 */
export function LeadIn({ children }: { children: string }) {
  const index = children.indexOf(': ');
  if (index < 1 || index > 60) return <>{children}</>;
  return (
    <>
      <strong>{children.slice(0, index + 1)}</strong>
      {children.slice(index + 1)}
    </>
  );
}
