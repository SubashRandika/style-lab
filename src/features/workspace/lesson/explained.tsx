import type { Lesson } from '@/content/lessons'
import { Highlighted } from '../highlighted'

/** Code that the preview does not run. It says so, because everything else in a lesson is live. */
export const Explained = ({ items }: { items: NonNullable<Lesson['explained']> }) => (
  <section>
    <h3 className="font-semibold">To read, not to try</h3>
    <p className="mb-3">This is explained only. The preview does not run this code.</p>
    <ul className="flex flex-col gap-4">
      {items.map(({ title, text, code, in: language }) => (
        <li key={title}>
          <p className="font-medium text-fg">{title}</p>
          <p>{text}</p>
          <pre className="mt-2 border-l border-dashed border-control pl-3 font-mono wrap-anywhere whitespace-pre-wrap">
            {language === 'js' ? code : <Highlighted code={code} language={language} />}
          </pre>
        </li>
      ))}
    </ul>
  </section>
)
