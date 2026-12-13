interface Props {
  nickname: string
  picture: string
  demo: boolean
  current: 'home' | 'settings'
  onSignOut: () => void
}

export default function Header({ nickname, picture, demo, current, onSignOut }: Props) {
  return (
    <header className="header">
      <a className="brand" href="#/">🎸 MyGuitarCoach</a>
      {demo && <span className="badge">示範模式</span>}
      <nav>
        <a className={current === 'home' ? 'tab active' : 'tab'} href="#/">課程</a>
        <a className={current === 'settings' ? 'tab active' : 'tab'} href="#/settings">設定</a>
      </nav>
      <div className="user">
        {picture && <img src={picture} alt="" referrerPolicy="no-referrer" />}
        <span className="nickname">{nickname}</span>
        <button onClick={onSignOut}>登出</button>
      </div>
    </header>
  )
}
