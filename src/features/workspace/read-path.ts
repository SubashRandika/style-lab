/** The place of an element, as in "0.2.1". Anything else in an address is ignored. */
export function readPath(params: { get(name: string): string | null }) {
  const at = params.get('at') ?? ''
  return /^\d+(\.\d+)*$/.test(at) ? at : undefined
}
