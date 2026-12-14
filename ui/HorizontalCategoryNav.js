import { memo, useEffect, useMemo, useRef, useState } from 'react'
import clsx from 'clsx'
import CategoryNavItem, { getAnchorId } from '../components/menu/CategoryNavItem'

// .anchor scroll-margin-top (globals.css, minus the navbar height added in getActiveId) + 2px of tolerance,
// so a section is active right after clicking its tab
const SECTION_OFFSET = 102
// after a tab click the page scrolls smoothly; the active tab is recomputed once scrolling stops
const SCROLL_IDLE_MS = 150
// sub-pixel scroll positions (zoom, fractional widths) must not count as hidden tabs
const EDGE_TOLERANCE = 2
// fades the tabs out at an edge of the strip instead of cutting them, only while that side hides more tabs
const EDGE_FADE = 'pointer-events-none absolute inset-y-0 w-3 sm:w-5 from-bloom-darkGreen-100 to-transparent transition-opacity duration-200'

const getNavCategories = ({ menuCategories }) => (
  menuCategories?.filter((category) => getAnchorId(category)) ?? []
)

// last section whose top has reached the offset (first one if none has)
const getActiveId = (ids) => {
  let activeId = ids[0]
  // collapsed MenuNavbar band height
  const navbarHeight = parseFloat(window.getComputedStyle(document.body).getPropertyValue('--menu-navbar-h')) || 0
  const offset = SECTION_OFFSET + navbarHeight

  ids.forEach((id) => {
    const top = document.getElementById(id)?.getBoundingClientRect().top
    if (top !== undefined && top <= offset) activeId = id
  })

  return activeId
}

const HorizontalCategoryNav = memo(({ categoryNav }) => {
  const categories = useMemo(() => getNavCategories(categoryNav), [categoryNav])
  const ids = useMemo(() => categories.map(getAnchorId), [categories])

  const [activeId, setActiveId] = useState(ids[0])
  // false until the first scroll-based computation of the active tab, so the tabs fade in already correct
  const [isReady, setIsReady] = useState(false)
  const navRef = useRef(null)
  const hasShownTabsRef = useRef(false)
  // timeout id while a tab click is scrolling the page, so the tabs in between are not highlighted
  const scrollLockRef = useRef(null)
  const lockUntilIdleRef = useRef(null)
  // sides of the tab strip that still hide tabs
  const [hidden, setHidden] = useState({ start: false, end: false })

  useEffect(() => {
    const nav = navRef.current
    if (!nav) return

    const update = () => {
      const start = nav.scrollLeft > EDGE_TOLERANCE
      const end = nav.scrollLeft + nav.clientWidth < nav.scrollWidth - EDGE_TOLERANCE
      setHidden((prev) => (prev.start === start && prev.end === end ? prev : { start, end }))
    }

    update()
    nav.addEventListener('scroll', update, { passive: true })
    // the strip is observed too: its width changes when the web font loads, without the nav resizing
    const observer = new window.ResizeObserver(update)
    observer.observe(nav)
    observer.observe(nav.firstElementChild)

    return () => {
      nav.removeEventListener('scroll', update)
      observer.disconnect()
    }
  }, [categories])

  useEffect(() => {
    let frame = null
    let settleFrame = null
    // stays false until the page has loaded and the browser had a chance to restore the scroll position
    let isSettled = false

    const updateActiveId = () => {
      setActiveId(getActiveId(ids))
      if (isSettled) setIsReady(true)
    }

    const settle = () => {
      settleFrame = window.requestAnimationFrame(() => {
        settleFrame = window.requestAnimationFrame(() => {
          settleFrame = null
          isSettled = true
          updateActiveId()
        })
      })
    }

    const lockUntilIdle = () => {
      window.clearTimeout(scrollLockRef.current)
      scrollLockRef.current = window.setTimeout(() => {
        scrollLockRef.current = null
        updateActiveId()
      }, SCROLL_IDLE_MS)
    }
    lockUntilIdleRef.current = lockUntilIdle

    const onViewportChange = () => {
      if (scrollLockRef.current !== null) {
        lockUntilIdle()
        return
      }
      if (frame !== null) return
      frame = window.requestAnimationFrame(() => {
        frame = null
        updateActiveId()
      })
    }

    onViewportChange()
    if (document.readyState === 'complete') settle()
    else window.addEventListener('load', settle, { once: true })
    window.addEventListener('scroll', onViewportChange, { passive: true })
    window.addEventListener('resize', onViewportChange)

    return () => {
      window.cancelAnimationFrame(frame)
      window.cancelAnimationFrame(settleFrame)
      window.removeEventListener('load', settle)
      window.clearTimeout(scrollLockRef.current)
      scrollLockRef.current = null
      window.removeEventListener('scroll', onViewportChange)
      window.removeEventListener('resize', onViewportChange)
    }
  }, [ids])

  useEffect(() => {
    const nav = navRef.current
    const tab = nav?.querySelector('[aria-current]')
    if (!tab) return

    nav.scrollTo({
      left: tab.offsetLeft - (nav.clientWidth - tab.offsetWidth) / 2,
      // the first positioning happens while the tabs are still fading in, so it must not be seen sliding
      behavior: hasShownTabsRef.current ? 'smooth' : 'instant'
    })
    if (isReady) hasShownTabsRef.current = true
  }, [activeId, isReady])

  if (categories.length === 0) return null

  return (
    // rendered as MenuNavbar's bottomBar
    <div className='bg-bloom-darkGreen-100'>
      <div className='relative mx-auto max-w-[1200px]'>
        <nav
          ref={navRef}
          aria-label='Categorías de la carta'
          className='flex items-center h-14 px-5 sm:px-10 md:px-14 overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
        >
          <div className='flex gap-1 w-max'>
            {categories.map((category) => (
              <CategoryNavItem
                key={category.id}
                category={category}
                isActive={getAnchorId(category) === activeId}
                isVisible={isReady}
                onClick={() => {
                  const id = getAnchorId(category)
                  lockUntilIdleRef.current?.()
                  setActiveId(id)
                  // no URL hash on purpose; smooth scroll comes from CSS scroll-behavior.
                  // First tab scrolls to the very top so the MenuNavbar band expands again
                  if (id === ids[0]) window.scrollTo({ top: 0 })
                  else document.getElementById(id)?.scrollIntoView({ block: 'start' })
                }}
              />
            ))}
          </div>
        </nav>
        <div aria-hidden className={clsx(EDGE_FADE, 'left-0 bg-gradient-to-r', hidden.start ? 'opacity-100' : 'opacity-0')} />
        <div aria-hidden className={clsx(EDGE_FADE, 'right-0 bg-gradient-to-l', hidden.end ? 'opacity-100' : 'opacity-0')} />
      </div>
    </div>
  )
})

export default HorizontalCategoryNav
