import Link from 'next/link'
import clsx from 'clsx'

const Button = ({ type = 'button', children, variant = 'primary', className, ...props }) => {
  const styles = clsx(
    'min-w-fit text-sm sm:text-base border border-solid py-1 px-10 rounded-[4px] !py-3 sm:!py-[5px] sm:px-[41.5px]',
    className,
    {
      'border-bloom-orange-100 text-bloom-orange-100': variant === 'primary',
      'border-bloom-softGray-100 text-bloom-softGray-100': variant === 'secondary',
      'border-[#D9D9D9] text-[#D9D9D9] bg-white/25': variant === 'nav',
      'border-bloom-silver-100 text-bloom-black-100 bg-bloom-silver-100': variant === 'light'
    }
  )

  if (type === 'link') {
    // internal routes go through the Next router; anything else is a plain anchor
    const Anchor = props.href?.startsWith('/') ? Link : 'a'

    return (
      <Anchor className={styles} {...props}>
        {children}
      </Anchor>
    )
  }

  return (
    <button {...props} className={styles}>
      {children}
    </button>
  )
}

export default Button
