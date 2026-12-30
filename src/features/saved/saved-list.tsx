'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { beforeAndAfterPath, comparisonOf } from '@/content/comparisons/path'
import { experimentPath } from '@/content/experiments/path'
import { listSaved, removeSaved, renameSaved, type SavedExperiment } from '@/stores/saved'
import { NameDialog } from './name-dialog'

type Copy = SavedExperiment & { name: string }

/** Saved in the Arena with the side it was compared with. */
const isPair = ({ other, property }: Copy) => other !== undefined && !comparisonOf(property)
const pathOf = (copy: Copy) =>
  isPair(copy)
    ? beforeAndAfterPath(copy.property, copy.id)
    : `${experimentPath(copy.property)}?saved=${encodeURIComponent(copy.id)}`

const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

export function SavedList({ titles }: { titles: Record<string, string> }) {
  const heading = useRef<HTMLHeadingElement>(null)
  const [copies, setCopies] = useState<Copy[] | 'unavailable'>()
  const [status, setStatus] = useState('')

  const load = () =>
    listSaved().then(
      (found) => setCopies(found),
      () => setCopies('unavailable'),
    )
  useEffect(() => void load(), [])

  const act = (work: Promise<unknown>, done: string) =>
    work.then(
      () => {
        setStatus(done)
        return load()
      },
      () => setStatus('That did not work. The browser did not allow the change.'),
    )

  return (
    // Room for the first line, which comes a moment later.
    <section className="min-h-20 sm:min-h-14">
      <h2 ref={heading} tabIndex={-1} className="mb-1 text-section font-semibold outline-none">
        Saved experiments
      </h2>
      <p role="status" className="text-success">
        {status}
      </p>
      {copies === 'unavailable' && (
        <p className="text-fg-2">
          This browser does not let StyleLab store anything, so nothing can be saved here.
        </p>
      )}
      {Array.isArray(copies) && copies.length === 0 && (
        <p className="text-fg-2">
          Nothing saved yet. Open an experiment and choose “Save a copy”. It stays in this browser.
        </p>
      )}
      {Array.isArray(copies) && copies.length > 0 && (
        <ul className="mt-3">
          {copies.map((copy) => {
            const { id, name, property, modified } = copy
            return (
              <li
                key={id}
                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line py-4"
              >
                <div className="min-w-0">
                  <Link
                    href={pathOf(copy)}
                    className="font-medium wrap-anywhere text-fg underline underline-offset-4"
                  >
                    {name}
                  </Link>
                  <p className="text-fg-2">
                    {titles[property] ?? <code className="font-mono">{property}</code>}
                    {isPair(copy) && ', before and after'}, changed {date.format(modified)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <NameDialog
                    key={name}
                    trigger={
                      <>
                        Rename<span className="sr-only"> {name}</span>
                      </>
                    }
                    title={`Rename “${name}”`}
                    action="Rename"
                    initial={name}
                    onName={(next) => act(renameSaved(id, next), `Renamed to “${next}”.`)}
                  />
                  <Dialog
                    trigger={
                      <>
                        Delete<span className="sr-only"> {name}</span>
                      </>
                    }
                    title={`Delete “${name}”?`}
                    actions={(close) => (
                      <>
                        <Button onPress={close}>Keep it</Button>
                        <Button
                          variant="primary"
                          onPress={() => {
                            close()
                            // Its own button is about to disappear.
                            void act(removeSaved(id), `Deleted “${name}”.`).then(() =>
                              heading.current?.focus(),
                            )
                          }}
                        >
                          Delete
                        </Button>
                      </>
                    )}
                  >
                    This removes the copy from this browser. You cannot undo it.
                  </Dialog>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
