import Image from 'next/image'
import Button from '../ui/Button'
import FlowerIcon from '../ui/FlowerIcon'

const Promotion = ({ hasFlower, promotionSection }) => {
  return (
    <section data-scroll-section id='promotion' aria-labelledby='promotion-title' className='relative'>
      <Image
        width={1440}
        height={700}
        className='max-h-[700px] min-h-[450px] object-cover w-full h-full'
        alt={promotionSection?.image?.title}
        src={promotionSection?.image?.url}
        loading='lazy'
      />
      <div aria-hidden='true' className='absolute top-0 left-0 h-full w-full bg-promotion-gradient' />
      <div className='absolute z-[35] top-0 left-0 right-0 bottom-0 flex flex-col justify-center p-5 sm:px-10 md:px-14'>
        {/* one heading for the section: the eyebrow and the big copy read as a single title */}
        <h2 id='promotion-title' className='flex flex-col'>
          <span className='text-lg sm:text-2xl text-bloom-orange-100 mb-3'>
            {promotionSection?.firstTitle}
          </span>
          {' '}
          <span
            className='text-[40px] sm:text-[70px] leading-[50px] sm:leading-[80px] text-bloom-softGray-100' dangerouslySetInnerHTML={{
              __html: promotionSection?.description
            }}
          />
        </h2>
        <div className='mt-[25px]'>
          <Button
            type='link'
            href={promotionSection?.promotionButton?.link}
            rel='noopener noreferrer'
            target='_blank'
            variant='secondary'
            className='inline-block text-center hover:border-bloom-orange-100 hover:bg-bloom-orange-100 hover:text-bloom-softGray-100'
          >
            {promotionSection?.promotionButton?.title}
          </Button>
        </div>
      </div>
      {hasFlower && (
        <div aria-hidden='true' className='absolute z-20 text-bloom-orange-100 top-[0px] left-1/2 sm:left-[42.92%] md:left-1/2 transform -translate-x-1/2 -translate-y-1/2'>
          <FlowerIcon className='size-[53px]' />
        </div>
      )}
      <div aria-hidden='true' className='absolute z-30 bottom-0 top-0 left-0 right-0 bg-promotion-bottom-gradient' />
    </section>
  )
}

export default Promotion
