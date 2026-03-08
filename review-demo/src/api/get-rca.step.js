export const config = {
  name: 'ReviewGetRCA',
  type: 'api',
  description: 'Get RCA result (review demo)',
  method: 'GET',
  path: '/demo/rca',
  emits: [],
  flows: ['review-demo'],
}

export const handler = async (req, { state }) => {
  const incidentId = req.queryParams?.incidentId

  let resolvedId = incidentId
  if (!resolvedId) {
    resolvedId = await state.get('review-demo', 'last-rca-id')
  }

  if (!resolvedId) {
    return {
      status: 404,
      body: { error: 'No RCA result available yet' },
    }
  }

  const rca = await state.get('rca-results', resolvedId)
  if (!rca) {
    return {
      status: 404,
      body: { error: 'RCA result not found', incidentId: resolvedId },
    }
  }

  return {
    status: 200,
    body: rca,
  }
}
