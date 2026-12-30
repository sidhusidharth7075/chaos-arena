import { useState } from 'react';
import { Arena } from './game/Arena';

type Screen = 'home' | 'practice';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [showHelp, setShowHelp] = useState(false);

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" onClick={(event) => { event.preventDefault(); setScreen('home'); }}>
          <span className="brand-mark">CA</span>
          <span>CHAOS<span className="brand-accent">ARENA</span></span>
        </a>
        <div className="topbar-right">
          <span className="phase-pill"><i /> PHASE 01 · PROTOTYPE</span>
          <button className="icon-button" aria-label="How to play" onClick={() => setShowHelp((value) => !value)}>?</button>
        </div>
      </header>

      {screen === 'home' ? (
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> THE PARTY STARTS HERE</div>
            <h1>READY.<br /><span>SET.</span><br /><em>CHAOS!</em></h1>
            <p className="hero-description">Tiny heroes. Huge trouble. Jump, dodge and out-chaos everyone in the arena.</p>
            <div className="hero-actions">
              <button className="primary-button" onClick={() => setScreen('practice')}>
                ENTER PRACTICE ARENA <span>↗</span>
              </button>
              <button className="secondary-button" onClick={() => setShowHelp((value) => !value)}>HOW TO PLAY</button>
            </div>
            <div className="hero-footnote"><span className="keycap">W</span><span className="keycap">A</span><span className="keycap">S</span><span className="keycap">D</span><span>TO MOVE</span><span className="footnote-divider" /><span className="keycap">SPACE</span><span>TO JUMP</span></div>
          </div>
          <div className="hero-art">
            <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
            <div className="art-glow" />
            <div className="character-stage">
              <div className="stage-shadow" />
              <div className="hero-character">
                <div className="char-ear left-ear" /><div className="char-ear right-ear" />
                <div className="char-body"><div className="char-belly" /><div className="char-eye eye-left" /><div className="char-eye eye-right" /><div className="char-mouth" /><div className="char-cheek cheek-left" /><div className="char-cheek cheek-right" /></div>
                <div className="char-foot foot-left" /><div className="char-foot foot-right" />
              </div>
            </div>
            <div className="float-tag tag-top">★ READY PLAYER 1</div>
            <div className="float-tag tag-bottom">NO RULES. JUST FUN.</div>
            <div className="spark spark-one">✦</div><div className="spark spark-two">✳</div><div className="spark spark-three">✦</div>
          </div>
        </section>
      ) : (
        <section className="practice-screen">
          <div className="practice-heading">
            <div><div className="eyebrow"><span className="eyebrow-line" /> TRAINING GROUNDS</div><h2>GET YOUR <em>CHAOS</em> ON</h2></div>
            <button className="secondary-button" onClick={() => setScreen('home')}>← MAIN MENU</button>
          </div>
          <div className="game-frame"><Arena /></div>
          <div className="practice-hint"><span className="keycap">W A S D</span> MOVE <span className="keycap">SPACE</span> JUMP <span className="keycap">SHIFT</span> SPRINT <span className="keycap">MOUSE</span> CAMERA</div>
        </section>
      )}

      {showHelp && (
        <div className="help-panel">
          <button className="help-close" aria-label="Close help" onClick={() => setShowHelp(false)}>×</button>
          <strong>HOW TO PLAY</strong>
          <p>Explore the practice arena using WASD. Jump over the colorful blocks, sprint with Shift and orbit the camera by dragging your mouse.</p>
          <p>This is Phase 1: local movement and the 3D foundation. Multiplayer rooms arrive in a later phase.</p>
        </div>
      )}
      <footer className="footer"><span>© 2026 CHAOS ARENA</span><span>BUILT FOR THE BEAUTIFUL CHAOS <b>✦</b></span><span>PROTOTYPE v0.1</span></footer>
    </main>
  );
}