import { META } from '../config'
import formatPrice from './formatPrice'

const clean = (text) => String(text ?? '').replace(/<br\s*\/?>/gi, ' ').replace(/\s+/g, ' ').trim()

const richTextToPlain = (node) =>
  node.nodeType === 'text' ? node.value : (node.content ?? []).map(richTextToPlain).join('')

const createDish = ({ title, uniqueTitle, description, price, vegan, spicy }) => {
  const details = [
    price ? formatPrice(price) : null,
    vegan ? 'vegano' : null,
    spicy > 0 ? `picante ${spicy} de 5` : null
  ].filter(Boolean).join(', ')
  const text = uniqueTitle ? '' : clean(description)

  return `- **${clean(title)}**${details ? ` (${details})` : ''}${text ? `: ${text}` : ''}`
}

const createCard = ({ title, price, list }) =>
  createDish({ title, price, description: Object.values(list ?? {}).join(', ') })

const createSection = ({ title, subtitle, sectionInfo, dishes, card }) => {
  const heading = [title, subtitle].map(clean).filter(Boolean).join(' - ')
  const info = (sectionInfo?.content ?? []).map((block) => clean(richTextToPlain(block))).filter(Boolean)
  const items = [...(dishes ?? []).map(createDish), ...(card ? [createCard(card)] : [])]

  return [heading ? `### ${heading}` : null, ...info, items.join('\n')].filter(Boolean).join('\n\n')
}

const createLlmsTxt = ({ menu, home, contact }) => {
  const { streetAddress, addressLocality } = META.address
  const { navbarButton, footer, menuCategories } = menu
  const sections = menuCategories.filter((category) => !category.mainTitle)

  const facts = [
    ['Tipo de local', 'restaurante y bar de cocina nikkei (fusión japonesa-peruana), sushi y coctelería de autor'],
    ['Dirección', `${streetAddress}, ${addressLocality}, Viña del Mar, Región de Valparaíso, Chile`],
    ['Cómo llegar', footer?.directionLink],
    ['Horarios', `varían según la temporada, se publican en Instagram (${META.instagram})`],
    ['Reservas', navbarButton?.link],
    ['Teléfono', contact?.number],
    ['Email', contact?.email],
    ['Instagram', footer?.contactLink],
    ['Precios', 'en pesos chilenos (CLP)']
  ].filter(([, value]) => value)

  return `${[
    `# ${META.title}`,
    `> ${META.description}`,
    clean(home?.descriptionFirstSection),
    clean(home?.descriptionSecondSection),
    facts.map(([label, value]) => `- ${label}: ${value}`).join('\n'),
    '## Páginas',
    [
      `- [Carta](${META.url}/carta): todos los platos, cócteles y bebidas con fotos y precios`,
      `- [Ubicación](${META.url}/ubicacion): dirección y cómo llegar`,
      `- [Contacto](${META.url}/contacto): teléfono, email y formulario`
    ].join('\n'),
    '## Carta completa',
    ...sections.map(createSection)
  ].filter(Boolean).join('\n\n')}\n`
}

export default createLlmsTxt
