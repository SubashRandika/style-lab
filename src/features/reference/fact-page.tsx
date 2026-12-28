import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'
import { componentsWith } from '@/content/components'
import { lessonByFact, linkTo, noteByFact } from '@/content/curriculum'
import { lessonPath } from '@/content/lessons/path'
import { modules } from '@/content/modules'
import { nameFont } from '@/features/curriculum/feature-list'
import { facts, sources } from '@/registry'
import { factPath, kindLabels } from '@/registry/labels'
import type { Fact } from '@/registry/schema'
import { FactList } from './fact-list'
import { availabilityText, browserNames, factRows, supportText } from './fact-text'

const link = 'text-accent underline underline-offset-4'

const property = (name: string) => facts.find((fact) => fact.id === `property:${name}`)

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line py-6">
      <h2 className="mb-3 text-section font-semibold">{title}</h2>
      {children}
    </section>
  )
}

function FactLinks({ items }: { items: Fact[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2">
      {items.map((fact) => (
        <li key={fact.id}>
          <Link href={factPath(fact)} prefetch={false} className={`${link} font-mono`}>
            {fact.name}
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function FactPage({ fact }: { fact: Fact }) {
  const owner = modules.find((module) => module.slug === fact.module)!
  const lesson = lessonByFact.get(fact.id)
  const note = noteByFact.get(fact.id)
  const rows = factRows(fact)
  const alias = fact.aliasOf ? property(fact.aliasOf) : undefined
  const longhands = (fact.longhands ?? []).flatMap((name) => property(name) ?? [])
  const components = fact.kind === 'property' ? componentsWith(fact.name) : []
  const shorthands = facts.filter(
    (other) => fact.kind === 'property' && other.longhands?.includes(fact.name),
  )
  return (
    <article className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <p className="mb-1 text-fg-2">
        {kindLabels[fact.kind].one} in{' '}
        <Link href={`/learn/${owner.slug}`} className={link}>
          {owner.title}
        </Link>
      </p>
      <h1
        className={`mb-3 text-title wrap-anywhere ${nameFont(fact.name) ? 'font-mono font-medium' : 'font-semibold'}`}
      >
        {fact.name}
      </h1>
      <div className="mb-8 flex max-w-[70ch] flex-col gap-2 text-lesson">
        <p>
          {lesson ? (
            <Link href={lessonPath(lesson)} className={link}>
              Open the lesson
            </Link>
          ) : note ? (
            note.text
          ) : (
            <>
              <strong className="font-medium">No lesson yet.</strong>{' '}
              <span className="text-fg-2">This page lists facts only.</span>
            </>
          )}
        </p>
        {note && (
          <p>
            Use{' '}
            {note.instead.map((id, index) => {
              const { name, path } = linkTo(id)
              return (
                <Fragment key={id}>
                  {index > 0 && ' and '}
                  <Link href={path} className={`${link} font-mono`}>
                    {name}
                  </Link>
                </Fragment>
              )
            })}{' '}
            instead.
          </p>
        )}
        {fact.deprecated && (
          <p>Deprecated. Avoid it in new work, because browsers may remove it.</p>
        )}
        {fact.vendor && <p>Vendor-specific. It is not part of standard CSS under this name.</p>}
        {fact.experimental && <p>Experimental. Its behaviour may still change.</p>}
        {alias && (
          <p>
            Another name for{' '}
            <Link href={factPath(alias)} className={`${link} font-mono`}>
              {alias.name}
            </Link>
            . Use that instead.
          </p>
        )}
      </div>
      {rows.length > 0 && (
        <Section title="Facts">
          <FactList rows={rows} />
        </Section>
      )}
      <Section title="Browser support">
        <p className="mb-4 max-w-[70ch]">{availabilityText(fact)}</p>
        <table className="w-full max-w-xl text-left">
          <thead>
            <tr>
              <th className="py-2 pr-4 font-medium">Browser</th>
              <th className="py-2 font-medium">Supported since version</th>
            </tr>
          </thead>
          <tbody>
            {(Object.keys(browserNames) as (keyof Fact['support'])[]).map((browser) => (
              <tr key={browser} className="border-t border-line">
                <th className="py-2 pr-4 font-normal">{browserNames[browser]}</th>
                <td className="py-2 text-fg-2">{supportText(fact.support[browser])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>
      {longhands.length > 0 && (
        <Section title="Sets these properties">
          <FactLinks items={longhands} />
        </Section>
      )}
      {shorthands.length > 0 && (
        <Section title="Also set by">
          <FactLinks items={shorthands} />
        </Section>
      )}
      {fact.includes && (
        <Section title="Functions used with it">
          <p className="font-mono text-fg-2">{fact.includes.join(', ')}</p>
        </Section>
      )}
      {components.length > 0 && (
        <Section title="In the Real-World Studio">
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {components.map(({ title, path }) => (
              <li key={path}>
                <Link href={path} prefetch={false} className={link}>
                  {title}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
      <Section title="Sources">
        <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-2">
          {fact.spec && (
            <li>
              <a href={fact.spec} className={link}>
                Specification
              </a>
            </li>
          )}
          {fact.mdn && (
            <li>
              <a href={fact.mdn} className={link}>
                MDN reference
              </a>
            </li>
          )}
        </ul>
        <p className="max-w-[70ch] text-fg-2">
          Facts come from{' '}
          {Object.entries(sources)
            .map(([name, version]) => `${name} ${version}`)
            .join(', ')
            .replace(/, ([^,]*)$/, ' and $1')}
          .
        </p>
      </Section>
    </article>
  )
}
