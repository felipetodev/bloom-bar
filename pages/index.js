import Footer from '../components/Footer'
import Hero from '../components/Hero'
import HomeExperience from '../components/HomeExperience'
import HomeSectionTwo from '../components/HomeSectionTwo'
import Navbar from '../components/Navbar'
import Promotion from '../components/Promotion'
import cmsApi from '../contentful/api-sdk'

const Home = ({ homePosts }) => {
  const {
    navbarButton,
    video,
    image,
    titleFirstSection,
    descriptionFirstSection,
    leftImageSecondSection,
    descriptionSecondSection,
    leftButtonSecondSection,
    rightButtonSecondSection,
    promotionSection,
    footer
  } = homePosts || {}

  const experiencePost = {
    titleFirstSection,
    descriptionFirstSection
  }
  const sectionTwoPost = {
    leftImageSecondSection,
    descriptionSecondSection,
    leftButtonSecondSection,
    rightButtonSecondSection

  }
  return (
    <>
      <Navbar navbarButton={navbarButton} />
      <main>
        <Hero video={video} image={image} />
        <HomeExperience experiencePost={experiencePost} />
        <HomeSectionTwo sectionTwoPost={sectionTwoPost} />
        <Promotion hasFlower promotionSection={promotionSection} />
      </main>
      <Footer footer={footer} />
    </>
  )
}

export default Home

export async function getStaticProps ({ preview = false }) {
  const homePosts = await cmsApi({ contentType: 'homePage', slug: 'home' })

  const { reservationWidgetScript: pageScripts = '' } = homePosts || {}

  return {
    props: {
      preview,
      homePosts,
      pageScripts
    }
  }
}
