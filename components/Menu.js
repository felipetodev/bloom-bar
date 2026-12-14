import { Fragment, useState } from 'react'
import Heading from './menu/Heading'
import Dish from './menu/Dish'
import CardImage from './menu/CardImage'
import CardOutlined from './menu/CardOutlined'
import { SectionInfo } from './menu/SectionInfo'
import Divider from './menu/Divider'
import FlowerIconSpacer, { FlowerIconSpacerSymbol } from '../ui/FlowerIconSpacer'
import DishDialog from './DishDialog'
import { getAnchorId } from './menu/CategoryNavItem'

const Menu = ({ menu }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedDish, setSelectedDish] = useState(null)

  const categories = menu?.menuCategories
  // per category index: a section belongs to the last divider above it
  const groups = []
  categories?.forEach((category, idx) => { groups[idx] = category?.mainTitle ?? groups[idx - 1] })

  const onSelectDish = (dish) => {
    setSelectedDish(dish)
    setIsOpen(true)
  }

  return (
    <>
      <FlowerIconSpacerSymbol />
      <main className='mt-14 mx-auto w-full max-w-[600px] md:max-w-[800px]'>
        {categories?.map((category, idx) => (
          <Fragment key={category?.id || idx}>
            {category?.mainTitle
              ? <Divider divider={category} />
              : (
                <div id={category.title ? getAnchorId(category) : undefined} className='h-fit anchor'>
                  {(category.title || category.subtitle) && (
                    <Heading title={category.title} subtitle={category.subtitle} image={category.sectionImage} />
                  )}
                  {category.sectionInfo && (
                    <SectionInfo content={category.sectionInfo} />
                  )}
                  <ul className='flex flex-col gap-3'>
                    {category.dishes?.map((dish, dishIdx) => (
                      <Dish
                        key={dish.id}
                        id={dish.id}
                        title={dish.title}
                        price={dish.price}
                        hasTitle={dish.uniqueTitle}
                        description={dish.description}
                        isVegan={dish.vegan}
                        spicy={dish.spicy}
                        image={dish.image}
                        placement={{ section: category.title, group: groups[idx], position: dishIdx + 1 }}
                        onSelectImage={() => onSelectDish(dish)}
                      />
                    ))}
                  </ul>
                  {category.image && (
                    <CardImage cardInfo={category.image} />
                  )}
                  {category.card && (
                    <CardOutlined cardInfo={category.card} />
                  )}
                  {idx !== categories.length - 1 && (
                    <div className='text-bloom-darkGreen-100 flex justify-center py-[55px] sm:py-[85px]'>
                      <FlowerIconSpacer />
                    </div>
                  )}
                </div>
                )}
          </Fragment>
        ))}
      </main>

      <DishDialog
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        dish={selectedDish}
      />

      {/* <DialogPromo /> */}
    </>
  )
}

export default Menu
