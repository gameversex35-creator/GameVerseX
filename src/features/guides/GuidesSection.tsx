import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import './guides.css';
import map from './assets/map.jpg';
import level1 from './assets/level-1.jpg';
import level2 from './assets/level-2.jpg';
import level3 from './assets/level-3.jpg';
import level4 from './assets/level-4.jpg';
import settingsBg from './assets/settings-bg.jpg';
import tips from './assets/tips.jpg';

const ROUTES = {
  maps: '/guides/maps',
  levels: '/guides/levels',
  settings: '/guides/optimization',
  tips: '/guides/tips',
} as const;

interface MapPin {
  x: number;
  y: number;
  label?: string;
}

const PINS: readonly MapPin[] = [
  { x: 47, y: 44, label: 'Gryphon Mountain' },
  { x: 68, y: 30 },
  { x: 27, y: 58 },
  { x: 75, y: 66 },
];

interface LevelSlice {
  img: string;
  n: number;
  current?: boolean;
  locked?: boolean;
}

const LEVELS: readonly LevelSlice[] = [
  { img: level1, n: 1 },
  { img: level2, n: 2 },
  { img: level3, n: 3, current: true },
  { img: level4, n: 4, locked: true },
];

interface GuideCardProps {
  title: string;
  text: string;
  href: string;
  children: ReactNode;
}

function Card({ title, text, href, children }: GuideCardProps) {
  return (
    <article className="gx-card">
      <Link to={href} aria-label={`Open ${title}`} className="gx-visual block">
        {children}
      </Link>
      <div className="gx-meta">
        <div>
          <h2>{title}</h2>
          <p>{text}</p>
        </div>
        <Link className="gx-btn" to={href} aria-label={`Explore ${title}`}>
          Explore
        </Link>
      </div>
    </article>
  );
}

export default function GuidesSection() {
  return (
    <section className="gx-guides">
      <header className="gx-head">
        <h1>Guides</h1>
        <p>Everything you need to get further in your game.</p>
      </header>

      <div className="gx-grid">
        <Card
          title="Maps & Locations"
          text="Find chests, bosses and collectibles."
          href={ROUTES.maps}
        >
          <img src={map} alt="World map with marked locations" />
          {PINS.map((p) => (
            <span
              key={`${p.x}-${p.y}`}
              className={`gx-pin${p.label ? ' is-main' : ''}`}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            >
              {p.label && <em>{p.label}</em>}
            </span>
          ))}
        </Card>

        <Card
          title="Game Levels"
          text="Walkthroughs for every chapter."
          href={ROUTES.levels}
        >
          <div className="gx-levels">
            {LEVELS.map((l) => (
              <div
                key={l.n}
                className={`gx-level${l.current ? ' is-current' : ''}${l.locked ? ' is-locked' : ''}`}
              >
                <img
                  src={l.img}
                  alt={`Chapter ${l.n}${l.locked ? ', locked' : ''}`}
                />
                {l.current && <span className="gx-tag">Continue</span>}
                {l.locked ? (
                  <svg className="gx-lock" viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="5" y="11" width="14" height="10" rx="2" />
                    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                  </svg>
                ) : (
                  <b>{l.n}</b>
                )}
              </div>
            ))}
          </div>
        </Card>

        <Card
          title="Settings & Optimization"
          text="Better FPS and controls that feel right."
          href={ROUTES.settings}
        >
          <img src={settingsBg} alt="" className="gx-dim" />
          <div className="gx-panel" aria-hidden="true">
            <div className="gx-seg">
              <span className="is-on">Performance</span>
              <span>Balanced</span>
              <span>Quality</span>
            </div>
            {[72, 40, 58].map((v) => (
              <div className="gx-slider" key={v}>
                <i style={{ width: `${v}%` }} />
                <s style={{ left: `${v}%` }} />
              </div>
            ))}
            <div className="gx-keys">
              <div className="gx-wasd">
                <kbd>W</kbd>
                <div>
                  <kbd>A</kbd>
                  <kbd>S</kbd>
                  <kbd>D</kbd>
                </div>
              </div>
              <kbd>Shift</kbd>
              <kbd className="gx-space" />
            </div>
          </div>
        </Card>

        <Card
          title="Tips & Tricks"
          text="Smarter ways to fight, survive and earn."
          href={ROUTES.tips}
        >
          <img src={tips} alt="Warriors fighting in a mountain pass" />
          <div className="gx-story">
            <small>Featured · 5 min read</small>
            <strong>How to win fights you should lose</strong>
          </div>
        </Card>
      </div>
    </section>
  );
}
