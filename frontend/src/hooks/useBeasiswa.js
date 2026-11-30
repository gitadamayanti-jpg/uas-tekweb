import { useQuery } from '@tanstack/react-query'
import { getBeasiswa } from '../services/beasiswaService'

export const useBeasiswa = () => {
  return useQuery({
    queryKey: ['beasiswa'],
    queryFn: getBeasiswa,
  })
}
