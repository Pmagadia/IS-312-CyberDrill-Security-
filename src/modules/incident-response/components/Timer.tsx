import { useEffect, useState } from 'react'
import { formatTime } from './time'

interface Props {
  startedAt: number // when they clicked Begin (Date.now())
  stoppedAt: number | null // when they made the last decision, or null while still playing
}

// Shows how long the player has been working the incident. Updates once a second.
export default function Timer({ startedAt, stoppedAt }: Props) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (stoppedAt !== null) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [stoppedAt])

  const elapsed = (stoppedAt ?? now) - startedAt
  return <span className="ir-timer">Time: {formatTime(elapsed)}</span>
}
