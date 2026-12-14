import { Html, Head, Main, NextScript } from 'next/document'

export default function Document ({ __NEXT_DATA__: nextData }) {
  const isCartaPath = nextData?.page?.startsWith('/carta')

  return (
    <Html lang='es' data-scroll-behavior='smooth'>
      <Head>
        <link rel='stylesheet' href='https://use.typekit.net/qwn6cbc.css' />
        <link rel='preconnect' href='https://fonts.googleapis.com' />
        <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
        <link href='https://fonts.googleapis.com/css2?family=Abel&family=Marcellus&display=swap' rel='stylesheet' />
        {process.env.VERCEL_ENV === 'production' && (
          <script defer src='https://cloud.umami.is/script.js' data-website-id='40298690-b6ee-49c1-a969-7586ab7c1416' />
        )}
      </Head>
      <body className={isCartaPath ? 'relative carta' : 'relative'}>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
