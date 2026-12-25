/** For a parent, says which child this page is showing. In another tab they may have moved on to a different one. */
export const childShown = (): Record<string, string> => {
  const id = document.querySelector<HTMLElement>('[data-child]')?.dataset.child;
  return id ? { 'x-child': id } : {};
};

/** Sends JSON and turns any failure into a message worth showing. */
export async function sendJson<T = Record<string, unknown>>(url: string, method: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: { ...childShown(), ...(body !== undefined && { 'Content-Type': 'application/json' }) },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });
  } catch {
    throw new Error('No connection. Check your internet and try again.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'That didn’t work. Try again in a few minutes.');
  return data;
}

export const formValues = (form: HTMLFormElement) =>
  Object.fromEntries(new FormData(form)) as Record<string, string>;
