type Searched = { title: string; category: string; summary: string; keywords: string }

/** Every word has to be somewhere in what we say about it. */
export function filterCards<T extends Searched>(all: T[], q: string, category: string) {
  const words = q.toLowerCase().split(/\s+/)
  return all.filter((one) => {
    const text = `${one.title} ${one.summary} ${one.keywords}`.toLowerCase()
    return (!category || one.category === category) && words.every((word) => text.includes(word))
  })
}
