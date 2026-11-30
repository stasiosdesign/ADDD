/* A report's "Featured report" switch (2026-11-30): the report the
   Resources menu shows. One report at a time: switching it on while
   another report is featured asks first ("Replace featured report?"), and
   Replace switches that one off (its published version and any draft, in
   one transaction) before this one goes on; Cancel leaves both as they
   were. With no other report featured it simply switches on.

   The data holds it too, whatever the Studio did: publishing a featured
   report takes the mark off every other report on the same site
   (src/sanity/publish/index.ts, "One featured report"), and the Resources
   menu reads the most recently changed if ever two were (Nav.astro). It
   writes only the `featured` field, on reports, and only when the editor
   switches this one on; opening a report changes nothing. */
import {useCallback, useEffect, useState} from 'react'
import {set, useClient, useFormValue, type BooleanInputProps} from 'sanity'
import {Card, Stack, Text} from '@sanity/ui'
import {ConfirmDialog} from '@stasiosdesign/sanity-cms'

type Other = {_id: string; title?: string}

const OTHERS = `*[_type == "report" && featured == true && !(_id in [$id, $draft])]{_id, title}`

export function FeaturedReportInput(props: BooleanInputProps) {
  const {value, onChange} = props
  const client = useClient({apiVersion: '2025-02-19'})
  const id = String(useFormValue(['_id']) ?? '').replace(/^drafts\./, '')
  const [others, setOthers] = useState<Other[]>([])
  // the switch turned on, held while the editor is asked
  const [held, setHeld] = useState<(() => void) | null>(null)
  const [error, setError] = useState('')

  // the reports featured besides this one (published or draft)
  const findOthers = useCallback(() => client.fetch<Other[]>(OTHERS, {id, draft: `drafts.${id}`}), [client, id])
  useEffect(() => {
    if (!id) return
    let live = true
    findOthers()
      .then((found) => live && setOthers(found))
      .catch(() => live && setOthers([]))
    return () => {
      live = false
    }
  }, [findOthers, id, value])

  // Switched on with another featured: asked first. Off, or nothing else
  // featured: as it is. Caught at the switch itself (its element's change),
  // as Sanity's switch makes its change from the form's own onChange
  const elementProps: BooleanInputProps['elementProps'] = {
    ...props.elementProps,
    onChange: (event) => {
      if (!(event.currentTarget as HTMLInputElement).checked || others.length === 0) return props.elementProps.onChange(event)
      setError('')
      setHeld(() => () => onChange(set(true)))
    },
  }

  // Replace: the others off, then this one on
  const replace = async () => {
    const apply = held
    try {
      const found = await findOthers()
      if (found.length > 0) {
        const tx = client.transaction()
        for (const other of found) tx.patch(other._id, (p) => p.set({featured: false}))
        // visible before this one goes on, so what the switch then reads is current
        await tx.commit({visibility: 'sync'})
      }
      setOthers([])
      apply?.()
    } catch {
      setError('The report featured until now couldn’t be switched off, so this one wasn’t switched on. Try again.')
    }
    setHeld(null)
  }

  const names = [...new Set(others.map((other) => other.title || 'Untitled'))]
  return (
    <Stack gap={3}>
      {props.renderDefault({...props, elementProps})}
      {!value && names.length > 0 && (
        <Text size={1} muted>
          Featured now: {names.join(', ')}.
        </Text>
      )}
      {value && names.length > 0 && (
        <Card padding={3} radius={2} tone="caution" border>
          <Text size={1}>Also featured: {names.join(', ')}. Only one report is shown; switch it off there.</Text>
        </Card>
      )}
      {error && (
        <Card padding={3} radius={2} tone="critical" border>
          <Text size={1}>{error}</Text>
        </Card>
      )}
      {held && (
        <ConfirmDialog id="featured-report-replace" title="Replace featured report?" action="Replace" onCancel={() => setHeld(null)} onConfirm={replace}>
          This will replace the currently featured report{names.length === 1 ? <>, <b>{names[0]}</b></> : ''}.
        </ConfirmDialog>
      )}
    </Stack>
  )
}
