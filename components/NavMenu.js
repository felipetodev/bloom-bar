import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { useRouter } from 'next/router'
import SignIcon from '../ui/SignIcon'
import MenuIcon from '../ui/MenuIcon'
import useMediaQuery from '../hooks/useMediaQuery'
import useScrollLock from '../hooks/useScrollLock'
import { motion } from 'framer-motion'

const NAV_MENU = [
  {
    name: 'INICIO',
    route: '/'
  },
  {
    name: 'CARTA',
    route: '/carta'
  },
  // {
  //   name: 'BLOOM REWARDS',
  //   route: '/rewards'
  // },
  {
    name: 'UBICACIÓN',
    route: '/ubicacion'
  },
  {
    name: 'CONTACTO',
    route: '/contacto'
  }
]

const hoverMQ = '(hover: hover) and (pointer: fine)'

const NavMenu = ({ setIsOpen, triggerRef }) => {
  const { pathname } = useRouter()
  const canHover = useMediaQuery(hoverMQ)
  const dialogRef = useRef(null)
  const [highlight, setHighlight] = useState({ hovered: null, focused: null, input: null })
  // the close icon sits exactly where the burger that opened the menu is
  const [triggerRect] = useState(() => {
    const trigger = triggerRef?.current
    return (trigger?.querySelector('svg') ?? trigger)?.getBoundingClientRect() ?? null
  })

  useScrollLock()

  useEffect(() => {
    const previous = document.activeElement
    dialogRef.current?.focus({ preventScroll: true })
    return () => previous?.focus?.({ preventScroll: true })
  }, [])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false)
      if (event.key !== 'Tab' || !dialogRef.current) return

      event.preventDefault()
      const items = [...dialogRef.current.querySelectorAll('a[href], button')]
      const index = items.indexOf(document.activeElement)
      const next = event.shiftKey
        ? (index <= 0 ? items.length - 1 : index - 1)
        : (index + 1) % items.length
      items[next].focus()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [setIsOpen])

  return createPortal(
    <motion.div
      ref={dialogRef}
      tabIndex={-1}
      role='dialog'
      aria-modal='true'
      aria-label='Menú'
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className='bg-bloom-black-100 fixed inset-0 z-[1000] outline-none'
    >
      <button
        type='button'
        aria-label='Cerrar menú'
        onClick={() => setIsOpen(false)}
        style={triggerRect ? { top: triggerRect.top, left: triggerRect.left, width: triggerRect.width, height: triggerRect.height } : undefined}
        className='absolute top-5 right-5 flex items-center justify-center cursor-pointer select-none'
      >
        <MenuIcon isOpen className='w-full h-auto' />
      </button>
      <nav aria-label='Principal' className='h-full'>
        <ul className='text-bloom-softGray-100 flex flex-col justify-center items-center h-full text-[40px] md:text-[60px]'>
          {NAV_MENU.map((it) => {
            return (
              <li
                key={it.name}
                onMouseEnter={() => {
                  if (canHover) setHighlight((current) => ({ ...current, hovered: it.name, input: 'pointer' }))
                }}
                onMouseLeave={() => setHighlight((current) => ({ ...current, hovered: null, input: 'pointer' }))}
                onFocus={(event) => {
                  if (event.target.matches(':focus-visible')) setHighlight((current) => ({ ...current, focused: it.name, input: 'keyboard' }))
                }}
                onBlur={() => setHighlight((current) => current.focused === it.name ? { ...current, focused: null, input: 'keyboard' } : current)}
                onClick={() => setIsOpen(false)}
              >
                <Link href={it.route} aria-current={pathname === it.route ? 'page' : undefined} className='block px-10 py-[18px] outline-none md:px-16 md:py-4'>
                  <span className='relative inline-block'>
                    {it.name}
                    <SignIcon isActive={highlight.hovered === it.name || highlight.focused === it.name} instant={highlight.input === 'keyboard'} />
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </motion.div>,
    document.body
  )
}

export default NavMenu
