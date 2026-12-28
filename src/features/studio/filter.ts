import type { Component } from '@/content/components/schema'

type Searched = Pick<Component, 'title' | 'category' | 'summary' | 'keywords'>

/** Every word has to be somewhere in what we say about the component. */
export function filterComponents<T extends Searched>(all: T[], q: string, category: string) {
  const words = q.toLowerCase().split(/\s+/)
  return all.filter((one) => {
    const text = `${one.title} ${one.summary} ${one.keywords}`.toLowerCase()
    return (!category || one.category === category) && words.every((word) => text.includes(word))
  })
}
