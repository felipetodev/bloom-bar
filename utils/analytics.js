import { parsePrice } from './formatPrice'

// Umami only loads on the Vercel production deployment (see _document), so anywhere else these calls do nothing
const track = (event, data) => {
  // undefined/null would be sent as empty properties
  const properties = Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== undefined && value !== null)
  )
  window.umami?.track(event, properties)
}

export const trackDishLike = ({ id, title, section, group, position, price, isVegan, spicy, hasImage }) => {
  track('dish_like', {
    dish: title,
    dish_id: id,
    section,
    group,
    dish_position: position,
    price: parsePrice(price),
    has_image: Boolean(hasImage),
    vegan: Boolean(isVegan),
    spicy: spicy ?? 0
  })
}
