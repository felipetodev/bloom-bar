import { useEffect } from 'react'

const $ = (selector) => document.querySelector(selector)

const TAB_KEY = 'Tab'
// room kept between a focused element and the viewport edges before the page has to follow it
const FOCUS_MARGIN = 24

const resetNativeScroll = () => {
  window.scrollTo(0, 0)
  for (const el of [document.body, $('#__next'), $('[data-scroll-container]')]) {
    if (el) {
      el.scrollTop = 0
      el.scrollLeft = 0
    }
  }
}

// Locomotive moves the page with transforms, so the browser cannot bring a focused element into view by itself.
// Its own Tab handling centers every focused element with a 1s animation, including the fixed navbar (which makes
// the page drift), so it is replaced: the page follows the keyboard focus only when the element is off screen
const followKeyboardFocus = (locomotive) => {
  const smooth = locomotive.scroll
  if (!smooth?.checkKey) return () => {}

  const onKeyDown = (event) => {
    if (event.key !== TAB_KEY) smooth.checkKey(event)
  }

  const onFocusIn = ({ target }) => {
    if (!(target instanceof window.HTMLElement)) return
    // focusing scrolls the document natively, which Locomotive expects to stay at the top
    // (again on the next frame: some browsers scroll the element into view after the focus events)
    resetNativeScroll()
    window.requestAnimationFrame(resetNativeScroll)

    if (smooth.stop) return
    // fixed elements (navbar) and third-party widgets live outside the scrolled sections
    if (!target.closest('[data-scroll-section]') || !target.matches(':focus-visible')) return

    const { top, bottom, height } = target.getBoundingClientRect()
    if (top >= FOCUS_MARGIN && bottom <= window.innerHeight - FOCUS_MARGIN) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    locomotive.scrollTo(target, {
      offset: -(window.innerHeight - height) / 2,
      // not 0: Locomotive divides by the duration and would render a NaN position for a frame
      duration: reducedMotion ? 1 : 300,
      disableLerp: reducedMotion
    })
  }

  window.removeEventListener('keydown', smooth.checkKey, false)
  window.addEventListener('keydown', onKeyDown, false)
  document.addEventListener('focusin', onFocusIn)

  return () => {
    window.removeEventListener('keydown', onKeyDown, false)
    document.removeEventListener('focusin', onFocusIn)
  }
}

const initLocoScroll = async () => {
  try {
    const LocomotiveScroll = (await import('locomotive-scroll')).default
    const dataScrollContainer = document.querySelector(
      '[data-scroll-container]'
    )

    if (!dataScrollContainer) {
      console.warn(
        'locomotive-scroll: [data-scroll-container] dataset was not found. You likely forgot to add it which will prevent Locomotive Scroll to work.'
      )
      return null
    }

    const locomotive = new LocomotiveScroll({
      el: dataScrollContainer ?? undefined,
      smooth: true
    })
    const stopFollowingFocus = followKeyboardFocus(locomotive)

    window.locomotive = locomotive
    setTimeout(() => window.locomotive?.update(), 500)

    return () => {
      stopFollowingFocus()
      locomotive.destroy()
      if (window.locomotive === locomotive) window.locomotive = null
    }
  } catch (error) {
    return null
  }
}

const useLocomotiveScroll = ({ location, ignore }) => {
  useEffect(() => {
    if (ignore) {
      $('body').style.overflow = 'auto'
      $('#__next').style.overflow = 'auto'
      window.locomotive = null
      return
    }

    $('body').style.overflow = 'hidden'
    $('#__next').style.overflow = 'hidden'

    // the instance is created asynchronously: if the effect is cleaned up first, it is destroyed as soon as it exists
    let disposed = false
    let destroy = null
    initLocoScroll().then((cleanup) => {
      if (disposed) cleanup?.()
      else destroy = cleanup
    })

    return () => {
      disposed = true
      destroy?.()
    }
  }, [location, ignore])
}

export default useLocomotiveScroll
