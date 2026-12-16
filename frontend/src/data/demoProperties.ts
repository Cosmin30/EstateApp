export type TransactionType = 'sale' | 'rent'
export type DemoPropertyType = 'apartment' | 'house' | 'studio'

export interface DemoProperty {
  id: string
  title: string
  transaction: TransactionType
  propertyType: DemoPropertyType
  price: number
  city: string
  neighborhood: string
  rooms: number
  area: number
  constructionYear: number
  image: string
}

export const transactionLabels: Record<TransactionType, string> = {
  sale: 'De vânzare',
  rent: 'De închiriat',
}

export const propertyTypeLabels: Record<DemoPropertyType, string> = {
  apartment: 'Apartament',
  house: 'Casă',
  studio: 'Garsonieră',
}

export const demoProperties: DemoProperty[] = [
  {
    id: 'apartament-copou-iasi',
    title: 'Apartament modern cu 3 camere',
    transaction: 'sale',
    propertyType: 'apartment',
    price: 145000,
    city: 'Iași',
    neighborhood: 'Copou',
    rooms: 3,
    area: 78,
    constructionYear: 2022,
    image: '/images/property-1.webp',
  },
  {
    id: 'casa-buna-ziua-cluj',
    title: 'Casă cu grădină și terasă',
    transaction: 'sale',
    propertyType: 'house',
    price: 289000,
    city: 'Cluj-Napoca',
    neighborhood: 'Bună Ziua',
    rooms: 4,
    area: 165,
    constructionYear: 2021,
    image: '/images/property-2.webp',
  },
  {
    id: 'apartament-universitate-bucuresti',
    title: 'Apartament luminos în centru',
    transaction: 'rent',
    propertyType: 'apartment',
    price: 750,
    city: 'București',
    neighborhood: 'Universitate',
    rooms: 2,
    area: 58,
    constructionYear: 2019,
    image: '/images/property-3.webp',
  },
  {
    id: 'garsoniera-cetate-timisoara',
    title: 'Garsonieră premium, complet mobilată',
    transaction: 'rent',
    propertyType: 'studio',
    price: 480,
    city: 'Timișoara',
    neighborhood: 'Cetate',
    rooms: 1,
    area: 36,
    constructionYear: 2023,
    image: '/images/property-4.webp',
  },
  {
    id: 'vila-tampa-brasov',
    title: 'Vilă contemporană cu piscină',
    transaction: 'sale',
    propertyType: 'house',
    price: 395000,
    city: 'Brașov',
    neighborhood: 'Tâmpa',
    rooms: 5,
    area: 240,
    constructionYear: 2020,
    image: '/images/property-5.webp',
  },
  {
    id: 'apartament-tatarasi-iasi',
    title: 'Apartament 2 camere, zonă liniștită',
    transaction: 'rent',
    propertyType: 'apartment',
    price: 620,
    city: 'Iași',
    neighborhood: 'Tătărași',
    rooms: 2,
    area: 64,
    constructionYear: 2018,
    image: '/images/property-6.webp',
  },
]

export const demoCities = Array.from(
  new Set(demoProperties.map((property) => property.city)),
).sort((a, b) => a.localeCompare(b, 'ro'))
