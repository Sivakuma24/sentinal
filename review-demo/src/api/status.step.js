export const config = {
  name: 'ReviewStatus',
  type: 'api',
  description: 'Get demo status for dashboard',
  method: 'GET',
  path: '/demo/status',
  emits: [],
  flows: ['review-demo'],
}

export const handler = async (req, { state }) => {
  const lastAlertId = await state.get('review-demo', 'last-alert-id')
  const lastRcaId = await state.get('review-demo', 'last-rca-id')
  const lastStage = await state.get('review-demo', 'last-stage')
  const metrics = (await state.get('review-demo', 'last-metrics')) || null

  const alert = lastAlertId ? await state.get('alerts', lastAlertId) : null
  const rca = lastRcaId ? await state.get('rca-results', lastRcaId) : null

  return {
    status: 200,
    body: {
      stage: lastStage || 'idle',
      alert,
      rca,
      metrics,
    },
  }
}
