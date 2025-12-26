import { useState, useCallback, useEffect } from 'react'
import confetti from 'canvas-confetti'
import './App.css'

// Gera números únicos para uma coluna específica
function generateColumnNumbers(min, max, count) {
  const numbers = []
  const available = []
  for (let i = min; i <= max; i++) {
    available.push(i)
  }

  for (let i = 0; i < count; i++) {
    const randomIndex = Math.floor(Math.random() * available.length)
    numbers.push(available.splice(randomIndex, 1)[0])
  }

  return numbers
}

// Gera uma cartela válida de Bingo 75 bolas
function generateBingoCard() {
  const columns = {
    B: generateColumnNumbers(1, 15, 5),
    I: generateColumnNumbers(16, 30, 5),
    N: generateColumnNumbers(31, 45, 5),
    G: generateColumnNumbers(46, 60, 5),
    O: generateColumnNumbers(61, 75, 5)
  }

  // Cria a grade 5x5
  const card = []
  for (let row = 0; row < 5; row++) {
    card.push([
      { value: columns.B[row], marked: false },
      { value: columns.I[row], marked: false },
      { value: columns.N[row], marked: false },
      { value: columns.G[row], marked: false },
      { value: columns.O[row], marked: false }
    ])
  }

  return card
}

// Verifica condições de vitória
function checkWin(card) {
  // Verificar linhas horizontais
  for (let row = 0; row < 5; row++) {
    if (card[row].every(cell => cell.marked)) return true
  }

  // Verificar colunas verticais
  for (let col = 0; col < 5; col++) {
    if (card.every(row => row[col].marked)) return true
  }

  // Verificar diagonal principal (↘)
  if ([0, 1, 2, 3, 4].every(i => card[i][i].marked)) return true

  // Verificar diagonal secundária (↙)
  if ([0, 1, 2, 3, 4].every(i => card[i][4 - i].marked)) return true

  return false
}

// Dispara confetes de celebração
function triggerConfetti() {
  const duration = 3000
  const end = Date.now() + duration

  const colors = ['#e94560', '#667eea', '#764ba2', '#00fff5', '#ff6b9d']

    ; (function frame() {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: colors
      })
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: colors
      })

      if (Date.now() < end) {
        requestAnimationFrame(frame)
      }
    }())
}

function BingoCell({ cell, onClick }) {
  const classNames = [
    'bingo-cell',
    cell.marked ? 'marked' : '',
    cell.isFreeSpace ? 'free-space' : ''
  ].filter(Boolean).join(' ')

  return (
    <div className={classNames} onClick={onClick}>
      {cell.isFreeSpace ? (
        <>
          <span className="free-star">⭐</span>
          GRÁTIS
        </>
      ) : (
        cell.value
      )}
    </div>
  )
}

function App() {
  const [card, setCard] = useState(() => generateBingoCard())
  const [hasWon, setHasWon] = useState(false)

  const handleCellClick = useCallback((rowIndex, colIndex) => {
    if (hasWon) return

    setCard(prevCard => {
      const newCard = prevCard.map((row, rIdx) =>
        row.map((cell, cIdx) => {
          if (rIdx === rowIndex && cIdx === colIndex && !cell.isFreeSpace) {
            return { ...cell, marked: !cell.marked }
          }
          return cell
        })
      )
      return newCard
    })
  }, [hasWon])

  // Verificar vitória quando a cartela muda
  useEffect(() => {
    if (!hasWon && checkWin(card)) {
      setHasWon(true)
      triggerConfetti()
    }
  }, [card, hasWon])

  const handleNewCard = () => {
    setCard(generateBingoCard())
    setHasWon(false)
  }

  const handleClearMarks = () => {
    setCard(prevCard =>
      prevCard.map((row, rowIdx) =>
        row.map((cell, colIdx) => {
          // Mantém o espaço livre marcado
          if (rowIdx === 2 && colIdx === 2) return cell
          return { ...cell, marked: false }
        })
      )
    )
    setHasWon(false)
  }

  const headers = ['B', 'I', 'N', 'G', 'O']

  return (
    <div className="bingo-container">
      <h1 className="bingo-title">Bingo</h1>
      <p className="bingo-subtitle">75 Bolas • Toque para marcar</p>

      <div className="bingo-card">
        <div className="bingo-header">
          {headers.map(letter => (
            <div key={letter} className="header-cell">{letter}</div>
          ))}
        </div>

        <div className="bingo-grid">
          {card.map((row, rowIndex) =>
            row.map((cell, colIndex) => (
              <BingoCell
                key={`${rowIndex}-${colIndex}`}
                cell={cell}
                onClick={() => handleCellClick(rowIndex, colIndex)}
              />
            ))
          )}
        </div>
      </div>

      <div className="button-container">
        <button className="btn btn-primary" onClick={handleNewCard}>
          Nova Cartela
        </button>
        <button className="btn btn-secondary" onClick={handleClearMarks}>
          Limpar
        </button>
      </div>

      {hasWon && (
        <div className="win-banner">
          <h2>🎉 BINGO! 🎉</h2>
        </div>
      )}
    </div>
  )
}

export default App
