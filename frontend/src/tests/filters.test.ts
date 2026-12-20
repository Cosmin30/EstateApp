import { describe, expect, it } from 'vitest'
import { countActiveFilters, describeFilters, filtersFromSearchParams, filtersToSearchParams, validateFilters } from '../utils/filters'

describe('filtre de căutare', () => {
  it('convertește filtrele în URL și înapoi, ignorând valorile goale', () => {
    const filters = { transactionType: 'rent' as const, city: 'Iași', minRooms: 2, maxPrice: 600, sort: 'price_asc' as const }
    const sp = filtersToSearchParams({ ...filters, q: '' }, 3)
    expect(sp.get('page')).toBe('3')
    expect(sp.has('q')).toBe(false)
    expect(filtersFromSearchParams(sp)).toEqual(filters)
    expect(countActiveFilters(filters)).toBe(4) // sortarea nu se numără
  })

  it('ignoră valorile numerice invalide din URL', () => {
    expect(filtersFromSearchParams(new URLSearchParams('minPrice=abc&maxArea=90'))).toEqual({ maxArea: 90 })
  })

  it('validează intervalele min ≤ max ca pe server', () => {
    expect(validateFilters({ minPrice: 500, maxPrice: 100 }).minPrice).toBeDefined()
    expect(validateFilters({ minRooms: 0 }).minRooms).toBe('Minimum 1 cameră')
    expect(validateFilters({ minPrice: 1, maxPrice: 2 })).toEqual({})
  })

  it('descrie lizibil o căutare salvată', () => {
    expect(describeFilters({ transactionType: 'sale', city: 'Cluj-Napoca', minRooms: 2, maxRooms: 2 })).toEqual(['Vânzare', 'Cluj-Napoca', 'Camere 2'])
    expect(describeFilters({})).toEqual(['Toate anunțurile'])
  })
})
