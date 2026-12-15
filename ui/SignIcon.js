import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

const transition = { delay: 0.1, duration: 0.5 }

const draw = {
  before: { x: '-101%' },
  drawn: (instant) => ({ x: 0, transition: instant ? { duration: 0 } : transition }),
  after: (instant) => ({ x: '101%', transition: instant ? { duration: 0 } : transition })
}

const fade = {
  before: { opacity: 0 },
  drawn: (instant) => ({ opacity: 1, transition: { duration: instant ? 0 : 0.15 } }),
  after: (instant) => ({ opacity: 0, transition: { duration: instant ? 0 : 0.15 } })
}

const SignIcon = ({ isActive, instant }) => {
  const reduceMotion = useReducedMotion()

  return (
    <span aria-hidden='true' className='absolute -inset-x-[0.12em] top-1/2 -z-10 h-[3px] -translate-y-1/2 overflow-hidden rounded-full pointer-events-none md:h-1'>
      <AnimatePresence custom={instant}>
        {isActive && (
          <motion.span
            key='stroke'
            custom={instant}
            variants={reduceMotion ? fade : draw}
            initial='before'
            animate='drawn'
            exit='after'
            className='block h-full rounded-full bg-bloom-orange-100'
          />
        )}
      </AnimatePresence>
    </span>
  )
}

export default SignIcon
