/* A report's "Featured report" switch (2026-11-30): the report the
   Resources menu shows. One report at a time: switching it on here
   switches it off on the report featured until now (its published version
   and any draft), so the editor never has to find that report first. The
   switch says which report that is before it is turned on.

   It writes only the `featured` field, on reports, and only when the
   editor switches this one on; opening a report changes nothing. */
import {useEffect, useRef, useState} from 'react'
import {useClient, useFormValue, type BooleanInputProps} from 'sanity'
import {Card, Stack, Text} from '@sanity/ui'

type Other = {_id: string; title?: string}

const OTHERS = `*[_type == "report" && featured == true && !(_id in [$id, $draft])]{_id, title}`

export function FeaturedReportInput(props: BooleanInputProps) {
  const {value} = props
  const client = useClient({apiVersion: '2025-02-19'})
  const id = String(useFormValue(['_id']) ?? '').replace(/^drafts\./, '')
  const [others, setOthers] = useState<Other[]>([])
  const [error, setError] = useState('')

  // the reports featured besides this one (published or draft)
  useEffect(() => {
    if (!id) return
    let live = true
    client
      .fetch<Other[]>(OTHERS, {id, draft: `drafts.${id}`})
      .then((found) => live && setOthers(found))
      .catch(() => live && setOthers([]))
    return () => {
      live = false
    }
  }, [client, id, value])

  // Switched on while this report is open (never on opening it: the value
  // it opened with is where `was` starts): the others switched off, so
  // only this one stays featured. Watched on the value itself, as the
  // Studio's own switch sets the field however it is drawn.
  const was = useRef(value)
  useEffect(() => {
    const switchedOn = value === true && was.current !== true
    was.current = value
    if (!switchedOn || !id) return
    client
      .fetch<Other[]>(OTHERS, {id, draft: `drafts.${id}`})
      .then((found) => {
        if (!found.length) return
        const tx = client.transaction()
        for (const other of found) tx.patch(other._id, (p) => p.set({featured: false}))
        return tx.commit({visibility: 'async'}).then(() => setOthers([]))
      })
      .catch(() => setError('The report featured before couldn’t be switched off. Switch it off there.'))
  }, [client, id, value])

  const names = [...new Set(others.map((other) => other.title || 'Untitled'))]
  return (
    <Stack gap={3}>
      {props.renderDefault(props)}
      {!value && names.length > 0 && (
        <Text size={1} muted>
          Featured now: {names.join(', ')}. Switching this on takes it off.
        </Text>
      )}
      {value && names.length > 0 && (
        <Card padding={3} radius={2} tone="caution" border>
          <Text size={1}>Also featured: {names.join(', ')}. Switch it off there; the menu shows the most recently changed.</Text>
        </Card>
      )}
      {error && (
        <Card padding={3} radius={2} tone="critical" border>
          <Text size={1}>{error}</Text>
        </Card>
      )}
    </Stack>
  )
}
