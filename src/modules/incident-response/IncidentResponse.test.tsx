import { act, fireEvent, render, screen } from '@testing-library/react'
import IncidentResponse from './IncidentResponse'
import { clearScores, getScores } from '../../shared/scoring'
import { rating } from './components/rating'
import { formatTime } from './components/time'

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))

describe('Incident Response Simulator screen', () => {
  beforeEach(() => clearScores())

  it('lists the scenarios', () => {
    render(<IncidentResponse />)
    expect(screen.getByRole('heading', { level: 1, name: 'Incident Response Simulator' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start Warm-up: The Found USB Drive' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start Phishing Account Takeover' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start Ransomware Outbreak' })).toBeInTheDocument()
  })

  it('plays the warm-up with the best choices and saves a perfect score', () => {
    render(<IncidentResponse />)
    click('Start Warm-up: The Found USB Drive')
    expect(screen.getByText(/Harbor Point Supply/)).toBeInTheDocument()
    click('Begin')

    click(/Keep it sealed/)
    expect(screen.getByText('Best choice')).toBeInTheDocument()
    click('Next decision')

    expect(screen.getByLabelText('Evidence')).toHaveTextContent('Salary_Review.pdf.exe')
    click(/It is malicious/)
    click('Next decision')

    click(/Record the incident/)
    click('See results')

    expect(screen.getByText('30 / 30')).toBeInTheDocument()
    expect(screen.getByText('100%')).toBeInTheDocument()
    expect(getScores()).toEqual([
      expect.objectContaining({ moduleId: 'incident-response', score: 30, maxScore: 30 }),
    ])
  })

  it('explains a wrong choice and shows the best response', () => {
    render(<IncidentResponse />)
    click('Start Warm-up: The Found USB Drive')
    click('Begin')
    click(/Plug it into your work computer/)

    expect(screen.getByText('Not the best choice')).toBeInTheDocument()
    expect(screen.getByText(/baiting attack/)).toBeInTheDocument()
    expect(screen.getByText('Best response:')).toBeInTheDocument()
    // Choices are locked once one is picked.
    expect(screen.getByRole('button', { name: /Hand it in/ })).toBeDisabled()
  })

  it('lets the player quit back to the scenario list', () => {
    render(<IncidentResponse />)
    click('Start Phishing Account Takeover')
    click('Begin')
    click('Quit scenario')
    expect(screen.getByRole('heading', { level: 1, name: 'Incident Response Simulator' })).toBeInTheDocument()
    expect(getScores()).toEqual([])
  })

  it('plays the ransomware scenario with the best choices and saves a perfect score', () => {
    render(<IncidentResponse />)
    click('Start Ransomware Outbreak')
    click('Begin')
    const best = [
      /start the incident response plan/,
      /Disconnect them from the network/,
      /signed in over Remote Desktop/,
      /Disable svc_backup/,
      /Advise against paying/,
      /Wipe and reinstall/,
      /offline backup after scanning/,
      /Hold a lessons-learned meeting/,
    ]
    best.forEach((answer, i) => {
      click(answer)
      click(i === best.length - 1 ? 'See results' : 'Next decision')
    })
    expect(screen.getByText('80 / 80')).toBeInTheDocument()
    expect(getScores()).toEqual([
      expect.objectContaining({ moduleId: 'incident-response', score: 80, maxScore: 80 }),
    ])
  })

  it('times the scenario and stops the clock at the last decision', () => {
    jest.useFakeTimers()
    try {
      render(<IncidentResponse />)
      click('Start Warm-up: The Found USB Drive')
      click('Begin')
      expect(screen.getByText('Time: 0:00')).toBeInTheDocument()

      act(() => jest.advanceTimersByTime(65_000))
      expect(screen.getByText('Time: 1:05')).toBeInTheDocument()

      click(/Keep it sealed/)
      click('Next decision')
      click(/It is malicious/)
      click('Next decision')
      click(/Record the incident/)
      // Time spent reading the last feedback does not count.
      act(() => jest.advanceTimersByTime(30_000))
      click('See results')
      expect(screen.getByText('Time: 1:05')).toBeInTheDocument()
    } finally {
      jest.useRealTimers()
    }
  })

  it('formats time as minutes and seconds', () => {
    expect(formatTime(0)).toBe('0:00')
    expect(formatTime(9_400)).toBe('0:09')
    expect(formatTime(65_000)).toBe('1:05')
    expect(formatTime(600_000)).toBe('10:00')
    expect(formatTime(-500)).toBe('0:00')
  })

  it('gives a verdict for each score range', () => {
    expect(rating(100)).toMatch(/Perfect/)
    expect(rating(90)).toMatch(/Strong/)
    expect(rating(70)).toMatch(/Getting there/)
    expect(rating(20)).toMatch(/Keep practicing/)
  })
})
