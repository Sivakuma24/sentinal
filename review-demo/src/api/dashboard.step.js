import { readFileSync } from 'fs'
import { join } from 'path'

export const config = {
  name: 'ReviewDashboard',
  type: 'api',
  description: 'Serves the review demo dashboard',
  method: 'GET',
  path: '/demo/dashboard',
  emits: [],
  flows: ['review-demo'],
}

export const handler = async () => {
  const dashboardPath = join(process.cwd(), 'public', 'dashboard.html')
  const html = readFileSync(dashboardPath, 'utf-8')

  return {
    status: 200,
    headers: {
      'Content-Type': 'text/html',
    },
    body: html,
  }
}
