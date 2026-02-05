import { useState, useRef, useEffect } from 'react'
import './App.css'

// ============================================
// MEDIA URLS - Replace these with your actual URLs
// ============================================
const MEDIA = {
  // Videos that play when wrong options are clicked - replace with your own
  wrongChoiceVideoA: 'https://www.w3schools.com/html/mov_bbb.mp4', // polar bears video
  wrongChoiceVideoB: 'https://www.w3schools.com/html/movie.mp4',   // bees video

  // Sad animal GIF/clip for when they click No
  sadAnimalGif: 'https://media.giphy.com/media/BEob5qwFkSJ7G/giphy.gif',

  // Celebratory GIF for when they click Yes
  celebrationGif: 'https://media.tenor.com/1msosVnGQYAAAAAi/soyjak-dance.gif',

  // Music that plays when she says yes
  celebrationMusic: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', // rock-ish track

  // Your singing video
  singingVideo: '/vid/WhatsApp Video 2026-02-05 at 4.42.28 PM (1).mp4',

  // GIFs for would you rather page
  landingGifs: [
    { src: 'https://media1.tenor.com/m/QdrfMv2CxRgAAAAC/office.gif', side: 'left' },
    { src: 'https://media1.tenor.com/m/v7U5R8E9e3oAAAAC/the-office-michael-scott.gif', side: 'left' },
    { src: 'https://media1.tenor.com/m/_QrDUXENGPgAAAAd/love-fart.gif', side: 'left' },
    { src: 'https://media.tenor.com/5OxIVaT4JYkAAAAi/monkey-monkeys.gif', side: 'right', big: true },
  ],
}

function App() {
  const [screen, setScreen] = useState('intro')
  const [eliminatedOptions, setEliminatedOptions] = useState([])
  const [playingVideo, setPlayingVideo] = useState(null)
  const [showEliminated, setShowEliminated] = useState(false)
  const [noClickCount, setNoClickCount] = useState(0)
  const [showSadResponse, setShowSadResponse] = useState(false)
  const [showCelebration, setShowCelebration] = useState(false)
  const [showFinalReveal, setShowFinalReveal] = useState(false)
  const [showSingingVideo, setShowSingingVideo] = useState(false)
  const [fadingOut, setFadingOut] = useState(false)
  const [noButtonPosition, setNoButtonPosition] = useState({ x: 0, y: 0 })

  // Intro screen state
  const [introPhase, setIntroPhase] = useState(0)
  const [declineClicked, setDeclineClicked] = useState(false)

  const [landingGifs] = useState(() => {
    const leftGifs = MEDIA.landingGifs.filter(g => g.side === 'left')
    const rightGifs = MEDIA.landingGifs.filter(g => g.side === 'right')

    const result = []
    leftGifs.forEach((gif, i) => {
      result.push({
        ...gif,
        top: 10 + i * 28,
        left: 3 + Math.random() * 5,
      })
    })
    rightGifs.forEach((gif) => {
      result.push({
        ...gif,
        top: 20,
        left: 75,
      })
    })
    return result
  })

  const videoRef = useRef(null)
  const audioRef = useRef(null)

  // Auto-advance intro phases
  useEffect(() => {
    if (screen !== 'intro') return
    if (introPhase >= 5) return

    const delays = [3000, 2000, 2500, 2500, 0]
    if (introPhase < 4) {
      const timer = setTimeout(() => {
        setIntroPhase(prev => prev + 1)
      }, delays[introPhase])
      return () => clearTimeout(timer)
    }
  }, [screen, introPhase])

  const moveNoButton = () => {
    if (noClickCount < 1) return
    const maxX = 150
    const maxY = 100
    const newX = (Math.random() - 0.5) * maxX * 2
    const newY = (Math.random() - 0.5) * maxY * 2
    setNoButtonPosition({ x: newX, y: newY })
  }

  const options = [
    { id: 'a', text: 'get deported to Antarctica and fight 500 hungry polar bears' },
    { id: 'b', text: 'eat fifty honey bees for breakfast' },
    { id: 'c', text: 'be my valentine' },
  ]

  const visibleOptions = options.filter(opt => !eliminatedOptions.includes(opt.id))

  const handleWrongChoice = (optionId) => {
    const videoUrl = optionId === 'a' ? MEDIA.wrongChoiceVideoA : MEDIA.wrongChoiceVideoB
    setPlayingVideo(videoUrl)
    setEliminatedOptions(prev => [...prev, optionId])
  }

  const handleVideoEnd = () => {
    setFadingOut(true)
    setTimeout(() => {
      setPlayingVideo(null)
      setShowEliminated(true)
      setFadingOut(false)
      setTimeout(() => setShowEliminated(false), 2000)
    }, 500)
  }

  const handleOptionClick = (optionId) => {
    if (optionId === 'c') {
      setFadingOut(true)
      setTimeout(() => {
        setScreen('actualQuestion')
        setFadingOut(false)
      }, 500)
    } else {
      handleWrongChoice(optionId)
    }
  }

  const handleNo = () => {
    setShowSadResponse(true)
    setNoClickCount(1)
  }

  const handleAskAgain = () => {
    setShowSadResponse(false)
  }

  const handleYes = () => {
    setFadingOut(true)
    setTimeout(() => {
      setShowCelebration(true)
      setFadingOut(false)
      setTimeout(() => {
        setShowFinalReveal(true)
      }, 2500)
    }, 500)
  }

  const handleProceed = () => {
    setFadingOut(true)
    setTimeout(() => {
      setScreen('wouldYouRather')
      setFadingOut(false)
    }, 500)
  }

  const handleDecline = () => {
    setDeclineClicked(true)
  }

  useEffect(() => {
    if (playingVideo && videoRef.current) {
      videoRef.current.play().catch(() => {})
    }
  }, [playingVideo])

  useEffect(() => {
    if (showCelebration && audioRef.current) {
      audioRef.current.volume = 0.7
      audioRef.current.play().catch(() => {})
    }
  }, [showCelebration])

  if (playingVideo) {
    return (
      <div className={`video-overlay ${fadingOut ? 'fade-out' : 'fade-in'}`}>
        <video
          ref={videoRef}
          src={playingVideo}
          onEnded={handleVideoEnd}
          className="fullscreen-video"
          playsInline
        />
      </div>
    )
  }

  // INTRO SCREEN
  if (screen === 'intro') {
    return (
      <div className={`container ${fadingOut ? 'fade-out' : 'fade-in'}`}>
        <div className="content intro-content">
          {introPhase === 0 && (
            <div className="intro-text fade-in">
              <p>What if this was sent by a serial killer.</p>
              <p className="intro-subtext">I can be a serial killer if i wanted to be.</p>
            </div>
          )}

          {introPhase === 1 && (
            <p className="dramatic-text fade-in">Noopur</p>
          )}

          {introPhase === 2 && (
            <p className="dramatic-text fade-in">I have something important to ask</p>
          )}

          {introPhase === 3 && (
            <p className="dramatic-text fade-in">No dw i dont wanna be a star</p>
          )}

          {introPhase >= 4 && (
            <div className="intro-buttons fade-in">
              <button className="proceed-btn" onClick={handleProceed}>
                Proceed
              </button>
              {!declineClicked ? (
                <button className="decline-btn" onClick={handleDecline}>
                  Decline
                </button>
              ) : (
                <p className="no-decline-text">I dont take no for an answer</p>
              )}
            </div>
          )}
        </div>
      </div>
    )
  }

  if (screen === 'wouldYouRather') {
    return (
      <div className={`container ${fadingOut ? 'fade-out' : 'fade-in'}`}>
        <div className="landing-gifs">
          {landingGifs.map((gif, i) => (
            <img
              key={i}
              src={gif.src}
              alt=""
              className={`landing-gif ${gif.big ? 'landing-gif-big' : ''}`}
              style={{ top: `${gif.top}%`, left: `${gif.left}%` }}
            />
          ))}
        </div>
        <div className="content">
          <h1 className="title">Would you rather</h1>

          <div className="options">
            {visibleOptions.map((option) => (
              <button
                key={option.id}
                className="option-btn"
                onClick={() => handleOptionClick(option.id)}
              >
                {option.id}) {option.text}
              </button>
            ))}
          </div>

          {showEliminated && (
            <p className="eliminated-text">One option eliminated.</p>
          )}
        </div>
      </div>
    )
  }

  if (screen === 'actualQuestion') {
    if (showCelebration) {
      return (
        <div className={`container ${fadingOut ? 'fade-out' : 'fade-in'}`}>
          <audio ref={audioRef} src={MEDIA.celebrationMusic} />
          <div className="content">
            <img
              src={MEDIA.celebrationGif}
              alt=""
              className="response-gif"
            />
            <p className="response-text">Okay. I'm glad.</p>

            {showFinalReveal && !showSingingVideo && (
              <button
                className="reveal-btn"
                onClick={() => {
                  if (audioRef.current) {
                    audioRef.current.pause()
                    audioRef.current.currentTime = 0
                  }
                  setShowSingingVideo(true)
                }}
              >
                I made something for you.
              </button>
            )}

            {showSingingVideo && (
              <video
                src={MEDIA.singingVideo}
                controls
                autoPlay
                className="singing-video"
              />
            )}
          </div>
        </div>
      )
    }

    if (showSadResponse) {
      return (
        <div className="container fade-in">
          <div className="content">
            <div className="sad-animals">
              <img src="/img/coon.jpg" alt="" className="sad-animal-img" />
              <img src="/img/doggo.jpg" alt="" className="sad-animal-img" />
              <img src="/img/seal.jpg" alt="" className="sad-animal-img" />
            </div>
            <p className="response-text">Think Again or They Get it.</p>
            <button className="ask-again-btn" onClick={handleAskAgain}>
              Ask again
            </button>
          </div>
        </div>
      )
    }

    const alreadySaidNo = noClickCount >= 1

    return (
      <div className={`container ${fadingOut ? 'fade-out' : 'fade-in'}`}>
        <div className="content">
          <img src="/img/dexta.jpg" alt="" className="dexta-img" />
          <p className="lead-in">{alreadySaidNo ? 'One more time.' : 'Okay. Real question.'}</p>
          <h1 className="title">Do you want to be my Valentine?</h1>

          <div className="yes-no-buttons">
            <button className="yes-btn" onClick={handleYes}>
              Yes
            </button>
            <button
              className="no-btn"
              onClick={handleNo}
              onMouseEnter={moveNoButton}
              style={{
                transform: `translate(${noButtonPosition.x}px, ${noButtonPosition.y}px)`,
                transition: alreadySaidNo ? 'transform 0.15s ease-out' : 'none',
              }}
            >
              No
            </button>
          </div>
        </div>
      </div>
    )
  }

  return null
}

export default App
