import api from './api'

let recommendationRequest = null

export const getRecommendation = async () => {
  if (recommendationRequest) {
    return recommendationRequest
  }

  recommendationRequest = api
    .get('/recommendation', {
      timeout: 15000,
    })
    .then((response) => response.data)
    .finally(() => {
      recommendationRequest = null
    })

  return recommendationRequest
}