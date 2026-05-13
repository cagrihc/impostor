import { useCallback, useMemo, useState } from 'react'

const KELIME_HAVUZU = [
  { dogruKelime: 'Kahve', benzerKelime: 'Çay' },
  { dogruKelime: 'Kedi', benzerKelime: 'Köpek' },
  { dogruKelime: 'Güneş', benzerKelime: 'Ay' },
  { dogruKelime: 'Telefon', benzerKelime: 'Tablet' },
  { dogruKelime: 'Deniz', benzerKelime: 'Göl' },
  { dogruKelime: 'Futbol', benzerKelime: 'Basketbol' },
  { dogruKelime: 'Pizza', benzerKelime: 'Lahmacun' },
  { dogruKelime: 'Kitap', benzerKelime: 'Dergi' },
]

function pickRandomItem(list) {
  return list[Math.floor(Math.random() * list.length)]
}

function pickImpostorIndex() {
  return Math.floor(Math.random() * 4)
}

const emptyNames = () => ['', '', '', '']

const initialReveal = () => ({
  step: 0,
  seen: [false, false, false, false],
})

export default function App() {
  const [phase, setPhase] = useState('setup')
  const [playerNames, setPlayerNames] = useState(emptyNames)
  const [activePair, setActivePair] = useState(null)
  const [impostorIndex, setImpostorIndex] = useState(null)
  const [reveal, setReveal] = useState(initialReveal)
  const [openCardIndex, setOpenCardIndex] = useState(null)

  const [speakerIndex, setSpeakerIndex] = useState(0)
  const [hints, setHints] = useState([])
  const [clueInput, setClueInput] = useState('')

  const players = useMemo(() => {
    if (!activePair || impostorIndex === null) return []
    return [0, 1, 2, 3].map((i) => ({
      id: i,
      name: playerNames[i] || `Oyuncu ${i + 1}`,
      isImpostor: i === impostorIndex,
      word: i === impostorIndex ? activePair.benzerKelime : activePair.dogruKelime,
    }))
  }, [activePair, impostorIndex, playerNames])

  const discussionComplete = hints.length >= 4
  const currentSpeaker = players[speakerIndex]

  const startGame = useCallback(() => {
    const trimmed = playerNames.map((n) => n.trim())
    if (trimmed.some((n) => !n)) return

    setPlayerNames(trimmed)
    setActivePair(pickRandomItem(KELIME_HAVUZU))
    setImpostorIndex(pickImpostorIndex())
    setReveal(initialReveal())
    setOpenCardIndex(null)
    setPhase('roles')
  }, [playerNames])

  const finishRevealAndGoToGame = useCallback(() => {
    setOpenCardIndex(null)
    setHints([])
    setSpeakerIndex(0)
    setClueInput('')
    setPhase('game')
  }, [])

  const confirmSeenCurrent = useCallback(() => {
    setReveal((prev) => {
      const seen = [...prev.seen]
      seen[prev.step] = true
      const step = prev.step >= 3 ? prev.step : prev.step + 1
      return { step, seen }
    })
    setOpenCardIndex(null)
  }, [])

  const allSeen = reveal.seen.every(Boolean)

  const submitClue = useCallback(() => {
    if (discussionComplete || phase !== 'game' || !currentSpeaker) return
    const word = clueInput.trim()
    if (!word) return

    setHints((prev) => [
      ...prev,
      {
        playerId: speakerIndex,
        playerName: currentSpeaker.name,
        word,
      },
    ])
    setClueInput('')
    setSpeakerIndex((i) => (i >= 3 ? i : i + 1))
  }, [clueInput, currentSpeaker, discussionComplete, phase, speakerIndex])

  const goToVoting = useCallback(() => {
    setPhase('vote')
  }, [])

  const resetToSetup = useCallback(() => {
    setPhase('setup')
    setActivePair(null)
    setImpostorIndex(null)
    setReveal(initialReveal())
    setOpenCardIndex(null)
    setHints([])
    setSpeakerIndex(0)
    setClueInput('')
  }, [])

  const { step: roleRevealIndex, seen: seenByPlayer } = reveal
  const currentRevealer = players[roleRevealIndex]

  return (
    <div className="min-h-screen bg-slate-950 bg-gradient-to-b from-indigo-950/90 via-slate-950 to-slate-950 text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-lg flex-col px-4 py-10">
        <header className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300/90">
            Impostor
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Kelime Oyunu
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            4 oyuncu · bir İmpostor · kelimeyi tahmin et
          </p>
        </header>

        {phase === 'setup' && (
          <section className="flex flex-1 flex-col gap-6 rounded-2xl border border-slate-800/80 bg-slate-900/40 p-6 shadow-xl shadow-black/20 backdrop-blur-sm">
            <h2 className="text-lg font-medium text-white">Oyuncu isimleri</h2>
            <div className="grid gap-3">
              {[0, 1, 2, 3].map((i) => (
                <label key={i} className="block text-left text-sm text-slate-400">
                  <span className="mb-1 block font-medium text-slate-300">
                    Oyuncu {i + 1}
                  </span>
                  <input
                    type="text"
                    value={playerNames[i]}
                    onChange={(e) => {
                      const v = e.target.value
                      setPlayerNames((prev) => {
                        const next = [...prev]
                        next[i] = v
                        return next
                      })
                    }}
                    placeholder={`İsim ${i + 1}`}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-base text-white outline-none ring-0 transition placeholder:text-slate-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                    maxLength={24}
                    autoComplete="off"
                  />
                </label>
              ))}
            </div>
            <button
              type="button"
              onClick={startGame}
              disabled={playerNames.some((n) => !n.trim())}
              className="mt-auto rounded-xl bg-indigo-500 px-4 py-3 text-center text-base font-semibold text-white shadow-lg shadow-indigo-900/40 transition enabled:hover:bg-indigo-400 enabled:active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
            >
              Oyunu Başlat
            </button>
          </section>
        )}

        {phase === 'roles' && currentRevealer && (
          <section className="flex flex-1 flex-col gap-5 rounded-2xl border border-slate-800/80 bg-slate-900/40 p-6 shadow-xl backdrop-blur-sm">
            <div className="text-center">
              <h2 className="text-lg font-semibold text-white">Rol kartları</h2>
              <p className="mt-1 text-sm text-slate-400">
                {allSeen ? (
                  <>
                    <span className="font-medium text-emerald-300">
                      Herkes kelimesini gördü.
                    </span>{' '}
                    Oyuna geçebilirsiniz.
                  </>
                ) : (
                  <>
                    Sıra:{' '}
                    <span className="font-medium text-indigo-300">
                      {currentRevealer.name}
                    </span>{' '}
                    — sadece kendi kartına dokun, kelimeyi gör, sonra gizle.
                  </>
                )}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {players.map((p) => {
                const isTheirTurn = p.id === roleRevealIndex
                const isOpen = openCardIndex === p.id
                const canTap = isTheirTurn && !seenByPlayer[p.id]

                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={!canTap}
                    onClick={() => {
                      if (!canTap) return
                      setOpenCardIndex((cur) => (cur === p.id ? null : p.id))
                    }}
                    className={`flex min-h-[140px] flex-col items-center justify-center rounded-2xl border px-3 py-4 text-center transition ${
                      seenByPlayer[p.id]
                        ? 'border-emerald-800/80 bg-emerald-950/30 text-emerald-200'
                        : isTheirTurn
                          ? 'border-indigo-500/70 bg-indigo-950/50 ring-2 ring-indigo-500/40'
                          : 'border-slate-800 bg-slate-950/50 text-slate-500'
                    } ${canTap ? 'cursor-pointer hover:border-indigo-400' : 'cursor-not-allowed opacity-60'}`}
                  >
                    <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      {p.name}
                    </span>
                    {seenByPlayer[p.id] ? (
                      <span className="mt-2 text-sm font-medium text-emerald-300">
                        Görüldü ✓
                      </span>
                    ) : isOpen ? (
                      <>
                        <span className="mt-3 text-2xl font-bold text-white">
                          {p.word}
                        </span>
                        <span className="mt-2 text-[11px] text-slate-400">
                          {p.isImpostor
                            ? 'Sen benzer kelimeyi görüyorsun.'
                            : 'Sen asıl kelimeyi görüyorsun.'}
                        </span>
                      </>
                    ) : (
                      <span className="mt-3 text-sm text-slate-400">
                        {isTheirTurn ? 'Dokun — kelimeyi aç' : 'Sıra sende değil'}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            {openCardIndex === roleRevealIndex && !seenByPlayer[roleRevealIndex] && (
              <button
                type="button"
                onClick={confirmSeenCurrent}
                className="rounded-xl border border-slate-600 bg-slate-800/80 py-3 text-sm font-semibold text-white hover:bg-slate-700"
              >
                Gizledim — sıradaki oyuncu
              </button>
            )}

            {allSeen && (
              <button
                type="button"
                onClick={finishRevealAndGoToGame}
                className="rounded-xl bg-indigo-500 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-900/40 hover:bg-indigo-400"
              >
                Kelimeler kapandı — oyuna geç
              </button>
            )}

            <button
              type="button"
              onClick={resetToSetup}
              className="text-center text-xs text-slate-500 underline-offset-2 hover:text-slate-400 hover:underline"
            >
              Kuruluma dön
            </button>
          </section>
        )}

        {phase === 'game' && players.length === 4 && (
          <section className="flex flex-1 flex-col gap-5 rounded-2xl border border-slate-800/80 bg-slate-900/40 p-6 shadow-xl backdrop-blur-sm">
            <div className="text-center">
              <h2 className="text-lg font-semibold text-white">Konuşma turu</h2>
              <p className="mt-1 text-sm text-slate-400">
                Sırayla tek kelimelik ipucu verin. Herkes söyledikten sonra oylamaya geçilir.
              </p>
            </div>

            {!discussionComplete && currentSpeaker && (
              <div className="rounded-2xl border-2 border-amber-400/90 bg-gradient-to-br from-amber-500/25 via-amber-950/50 to-orange-950/40 p-6 text-center shadow-lg shadow-amber-900/30 ring-4 ring-amber-500/20">
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-200/90">
                  Sıra sende
                </p>
                <p className="mt-3 font-serif text-2xl font-bold leading-snug text-white sm:text-3xl">
                  Sıra <span className="text-amber-300">{currentSpeaker.name}</span>
                  &apos;da:
                </p>
                <p className="mt-2 text-base font-medium text-amber-100/95">
                  Bir ipucu kelime söyle!
                </p>
              </div>
            )}

            {discussionComplete && (
              <div className="rounded-xl border border-emerald-700/60 bg-emerald-950/35 px-4 py-3 text-center text-sm text-emerald-100">
                Bu turda herkes ipucunu verdi. Oylamaya geçebilirsiniz.
              </div>
            )}

            <ul className="space-y-2">
              {players.map((p) => {
                const isSpeaking =
                  !discussionComplete && p.id === speakerIndex
                return (
                  <li
                    key={p.id}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm transition ${
                      isSpeaking
                        ? 'border-amber-400/80 bg-amber-500/15 shadow-md shadow-amber-900/20 ring-2 ring-amber-400/50'
                        : 'border-slate-800 bg-slate-950/40 text-slate-400'
                    }`}
                  >
                    <span
                      className={`font-medium ${isSpeaking ? 'text-amber-50' : 'text-slate-200'}`}
                    >
                      {p.name}
                    </span>
                    {isSpeaking && (
                      <span className="shrink-0 rounded-full bg-amber-500 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-slate-950">
                        Konuşuyor
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>

            {!discussionComplete && (
              <div className="flex flex-col gap-3">
                <label className="block text-left text-sm font-medium text-slate-300">
                  İpucu kelimen
                  <input
                    type="text"
                    value={clueInput}
                    onChange={(e) => setClueInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') submitClue()
                    }}
                    placeholder="Tek kelime veya kısa ipucu"
                    maxLength={48}
                    autoComplete="off"
                    className="mt-2 w-full rounded-xl border border-slate-600 bg-slate-950/90 px-4 py-3 text-base text-white outline-none placeholder:text-slate-600 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/35"
                  />
                </label>
                <button
                  type="button"
                  onClick={submitClue}
                  disabled={!clueInput.trim()}
                  className="rounded-xl bg-amber-500 py-3 text-base font-bold text-slate-950 shadow-lg shadow-amber-900/40 transition enabled:hover:bg-amber-400 enabled:active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-500"
                >
                  Gönder
                </button>
              </div>
            )}

            {discussionComplete && (
              <button
                type="button"
                onClick={goToVoting}
                className="rounded-xl bg-violet-600 py-3.5 text-base font-bold text-white shadow-lg shadow-violet-950/50 ring-2 ring-violet-400/40 hover:bg-violet-500"
              >
                Oylamaya Git
              </button>
            )}

            <div className="mt-1 border-t border-slate-800/80 pt-5">
              <h3 className="mb-3 text-center text-sm font-semibold uppercase tracking-wide text-slate-400">
                Söylenen İpuçları
              </h3>
              {hints.length === 0 ? (
                <p className="text-center text-sm text-slate-500">
                  Henüz ipucu yok. İlk sıra 1. oyuncuda.
                </p>
              ) : (
                <ul className="grid max-h-[min(40vh,320px)] grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
                  {hints.map((h, idx) => (
                    <li
                      key={`${h.playerId}-${idx}`}
                      className="flex flex-col rounded-xl border border-slate-700/90 bg-slate-900/80 px-4 py-3 shadow-md"
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        #{idx + 1} · {h.playerName}
                      </span>
                      <span className="mt-1.5 text-lg font-semibold text-white">
                        {h.word}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button
              type="button"
              onClick={resetToSetup}
              className="text-center text-xs text-slate-500 underline-offset-2 hover:text-slate-400 hover:underline"
            >
              Yeni oyun (kurulum)
            </button>
          </section>
        )}

        {phase === 'vote' && players.length === 4 && (
          <section className="flex flex-1 flex-col gap-6 rounded-2xl border border-violet-800/80 bg-slate-900/50 p-6 shadow-xl backdrop-blur-sm">
            <div className="text-center">
              <h2 className="text-xl font-bold text-white">Oylama</h2>
              <p className="mt-2 text-sm text-slate-400">
                İmpostoru tartışıp oyun kurallarınıza göre oylayın. Bir sonraki adımda burada
                oy pusulası olacak.
              </p>
            </div>
            <div className="rounded-xl border border-slate-700 bg-slate-950/50 p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Son ipuçları özeti
              </p>
              <ul className="mt-2 space-y-1 text-sm text-slate-300">
                {hints.map((h, i) => (
                  <li key={`vote-${i}`}>
                    <span className="text-slate-500">{h.playerName}:</span>{' '}
                    {h.word}
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={resetToSetup}
              className="mt-auto rounded-xl bg-slate-700 py-3 text-sm font-semibold text-white hover:bg-slate-600"
            >
              Kuruluma dön
            </button>
          </section>
        )}
      </div>
    </div>
  )
}
