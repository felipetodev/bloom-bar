import { documentToReactComponents } from '@contentful/rich-text-react-renderer'

const options = {
  renderMark: {
    bold: (text) => <strong className='font-bold'>{text}</strong>
  }
}

export const SectionInfo = ({ content }) => (
  <div className='relative z-10 mb-3 rounded-2xl bg-bloom-silver-200 px-5 py-6 sm:px-10 sm:py-8 text-center text-bloom-darkGreen-100 font-manrope font-medium text-[13px] leading-5 sm:text-[15px] sm:leading-6 text-pretty [&_p+p]:mt-2 [&_p:empty]:hidden'>
    {documentToReactComponents(content, options)}
  </div>
)
