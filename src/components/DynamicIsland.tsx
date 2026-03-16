'use client'

export interface MenuItem {
  id: string
  icon: string
  label: string
  href?: string
  onClick?: () => void
}

export interface DynamicIslandProps {
  items: MenuItem[]
  position?: 'top' | 'bottom'
}

export default function DynamicIsland({ 
  items,
  position = 'bottom' 
}: DynamicIslandProps) {
  const handleItemClick = (item: MenuItem) => {
    if (item.onClick) {
      item.onClick()
    }
    if (item.href) {
      window.location.href = item.href
    }
  }

  return (
    <div style={getIslandStyles(position)}>
      <div style={getMenuStyles()}>
        {items.map((item) => (
          <button
            key={item.id}
            style={getItemStyles()}
            onClick={() => handleItemClick(item)}
            title={item.label}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <span style={{ fontSize: '16px', display: 'flex', alignItems: 'center' }}>{item.icon}</span>
            <span style={{ display: 'flex', alignItems: 'center' }}>{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function getIslandStyles(position: 'top' | 'bottom') {
  return {
    position: 'fixed' as const,
    zIndex: 9999,
    background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.02))',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    borderRadius: '50px',
    padding: '10px 16px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2), inset 0 1px 1px rgba(255, 255, 255, 0.1)',
    [position]: '2rem',
    left: '50%',
    transform: 'translateX(-50%)',
  } as React.CSSProperties
}

function getMenuStyles() {
  return {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  } as React.CSSProperties
}

function getItemStyles() {
  return {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 12px',
    border: 'none',
    background: 'transparent',
    borderRadius: '20px',
    cursor: 'pointer',
    color: '#ffffff',
    fontSize: '13px',
    fontWeight: '500',
    whiteSpace: 'nowrap' as const,
    transition: 'all 0.2s ease',
    userSelect: 'none' as const,
  } as React.CSSProperties
}
