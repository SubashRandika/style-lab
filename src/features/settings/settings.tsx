'use client'

import { useState, type ReactNode } from 'react'
import { setTheme } from '@/components/layout/theme'
import { ThemeSwitch } from '@/components/layout/theme-switch'
import { Button } from '@/components/ui/button'
import { ButtonLink } from '@/components/ui/button-link'
import { Dialog } from '@/components/ui/dialog'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { modes } from '@/content/modes'
import { ModeSelect } from '@/features/shell/mode-select'
import { clearPreferences, resetLayout, setPredict, usePreferences } from '@/stores/preferences'
import { clearSaved } from '@/stores/saved'

function Row({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-line py-5">
      <div className="max-w-[52ch]">
        <h2 className="text-lesson font-bold">{title}</h2>
        <p className="text-fg-2">{text}</p>
      </div>
      {children}
    </section>
  )
}

export function Settings() {
  const mode = usePreferences((state) => state.mode)
  const predict = usePreferences((state) => state.predict)
  const [status, setStatus] = useState('')
  return (
    <>
      <Row title="Theme" text="System follows your device.">
        <ThemeSwitch />
      </Row>
      <Row title="Learning mode" text={modes.find(({ value }) => value === mode)!.description}>
        <ModeSelect />
      </Row>
      <Row
        title="Guess first"
        text="Lessons ask what a change will do before they make it. Choosing a learning mode sets this: on for Explorer, off for the others."
      >
        <SegmentedControl
          label="Guess first"
          value={predict ? 'on' : 'off'}
          options={[
            { value: 'on', label: 'On' },
            { value: 'off', label: 'Off' },
          ]}
          onChange={(value) => setPredict(value === 'on')}
        />
      </Row>
      <Row title="Layout" text="Bring back the original size and position of every panel.">
        <Button
          onPress={() => {
            resetLayout()
            setStatus('Layout reset.')
          }}
        >
          Reset layout
        </Button>
      </Row>
      <Row
        title="Your data"
        text="StyleLab keeps your settings, last lesson and experiments in this browser. Nothing is sent anywhere."
      >
        <Dialog
          trigger="Delete my data"
          title="Delete your data?"
          actions={(close) => (
            <>
              <Button onPress={close}>Keep my data</Button>
              <Button
                variant="primary"
                onPress={() => {
                  clearPreferences()
                  setTheme('system')
                  clearSaved().then(
                    () => setStatus('Your data was deleted.'),
                    () =>
                      setStatus(
                        'Your settings were deleted. The browser did not allow deleting experiments.',
                      ),
                  )
                  close()
                }}
              >
                Delete my data
              </Button>
            </>
          )}
        >
          This removes your theme, learning mode, layout, last lesson and every experiment,
          including saved copies, from this browser. You cannot undo it.
        </Dialog>
      </Row>
      <Row
        title="More"
        text="See the introduction again, get help, or look at the parts StyleLab is made of."
      >
        <div className="flex flex-wrap gap-2">
          <ButtonLink href="/welcome">Welcome screen</ButtonLink>
          <ButtonLink href="/help">Help</ButtonLink>
          <ButtonLink href="/design-system">Design system</ButtonLink>
        </div>
      </Row>
      <p role="status" className="min-h-6 text-success">
        {status}
      </p>
    </>
  )
}
