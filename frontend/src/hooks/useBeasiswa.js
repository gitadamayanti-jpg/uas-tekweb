import { useQuery } from '@tanstack/react-query'
import { getBeasiswa } from '../services/beasiswaService'

export const useBeasiswa = (filters = {}) => {
  return useQuery({
    queryKey: ['beasiswa', filters],
    queryFn: () => getBeasiswa(filters),
    placeholderData: (previousData) => previousData,
  })
}
