import crypto from 'node:crypto'

export const config = {
  name: 'ReviewTriggerRCA',
  type: 'api',
  description: 'Trigger RCA analysis (review demo)',
  method: 'POST',
  path: '/demo/trigger-rca',
  emits: ['alert.detected'],
  flows: ['review-demo'],
}

export const handler = async (req, { logger, emit, state }) => {
  const body = req.body || {}

  const now = new Date().toISOString()
  const alert = {
    id: crypto.randomUUID(),
    alertType: body.alertType || 'high_memory',
    severity: body.severity || 'high',
    timestamp: now,
    metric: body.metric || 'memory_usage_percent',
    currentValue: Number(body.currentValue ?? 92),
    threshold: Number(body.threshold ?? 60),
    affectedResource: body.affectedResource || 'host',
    logs: Array.isArray(body.logs) ? body.logs : [],
    metadata: body.metadata || {},
  }

  const metrics = buildMetricsFromAlert(alert)

  await state.set('alerts', alert.id, alert)
  await state.set('review-demo', 'last-alert-id', alert.id)
  await state.set('review-demo', 'last-metrics', metrics)
  await state.set('review-demo', 'last-stage', 'alert_detected')

  await emit({ topic: 'alert.detected', data: alert })

  logger.info('Review demo alert emitted', { alertId: alert.id })

  return {
    status: 200,
    body: {
      success: true,
      message: 'RCA triggered',
      alert,
      metrics,
    },
  }
}

function buildMetricsFromAlert(alert) {
  const base = {
    memory: 24,
    cpu: 12,
    disk: 18,
    latency: 42,
    errorRate: 0.2,
  }

  switch (alert.alertType) {
    case 'high_memory':
      return { ...base, memory: 92, cpu: 35, disk: 28, latency: 85, errorRate: 0.4 }
    case 'cpu_spike':
      return { ...base, memory: 55, cpu: 91, disk: 24, latency: 120, errorRate: 0.6 }
    case 'disk_full':
      return { ...base, memory: 48, cpu: 22, disk: 96, latency: 95, errorRate: 0.3 }
    case 'network_latency':
      return { ...base, memory: 44, cpu: 28, disk: 20, latency: 210, errorRate: 1.2 }
    case 'container_down':
      return { ...base, memory: 58, cpu: 42, disk: 36, latency: 130, errorRate: 1.8 }
    default:
      return base
  }
}
