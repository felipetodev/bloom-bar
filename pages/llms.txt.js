import cmsApi from '../contentful/api-sdk'
import createLlmsTxt from '../utils/llmsTxt'

export async function getServerSideProps ({ res }) {
  const [menu, home, contact] = await Promise.all([
    cmsApi({ contentType: 'menuV2' }),
    cmsApi({ contentType: 'homePage', slug: 'home' }),
    cmsApi({ contentType: 'contactPage', slug: 'contact' })
  ])

  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  res.setHeader(
    'Cache-Control',
    'public, s-maxage=1200, stale-while-revalidate=600'
  )
  res.write(createLlmsTxt({ menu, home, contact }))
  res.end()

  return {
    props: {}
  }
}

export default function LlmsTxt () {
  return null
}
