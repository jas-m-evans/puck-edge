import type { IScheduleProvider } from './providers/types'
import { MockScheduleProvider } from './providers/mock-provider'
import { NHLApiProvider } from './providers/nhl-api-provider'

let _provider: IScheduleProvider | null = null

/**
 * Returns the active schedule provider.
 * Reads USE_MOCK_PROVIDER from env at call time so tests can override it.
 */
export function getScheduleProvider(): IScheduleProvider {
  if (_provider) return _provider

  const useMock = process.env.USE_MOCK_PROVIDER !== 'false'
  _provider = useMock
    ? new MockScheduleProvider()
    : new NHLApiProvider(process.env.NHL_API_BASE_URL)

  return _provider
}

/** Force a specific provider (used in tests). */
export function setScheduleProvider(provider: IScheduleProvider) {
  _provider = provider
}

/** Reset to default (useful between tests). */
export function resetScheduleProvider() {
  _provider = null
}
