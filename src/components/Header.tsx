interface Props {
  nickname: string
  picture: string
  demo: boolean
  view: 'home' | 'settings'
  onNavigate: (v: 'home' | 'settings') => void
  onSignOut: () => void
}

export default function Header({ nickname, picture, demo, view, onNavigate, onSignOut }: Props) {
  return (
    <header className="header">
      <button className="brand" onClick={() => onNavigate('home')}>
        🎸 MyGuitarCoach
      </button>
      {demo && <span className="badge">示範模式</span>}
      <nav>
        <button className={view === 'home' ? 'tab active' : 'tab'} onClick={() => onNavigate('home')}>
          課程
        </button>
        <button className={view === 'settings' ? 'tab active' : 'tab'} onClick={() => onNavigate('settings')}>
          設定
        </button>
      </nav>
      <div className="user">
        {picture && <img src={picture} alt="" referrerPolicy="no-referrer" />}
        <span className="nickname">{nickname}</span>
        <button onClick={onSignOut}>登出</button>
      </div>
    </header>
  )
}
