import * as Sentry from '@sentry/browser'
import { layerTracer } from '@sentry/effect/client'
import { Cause, Layer } from 'effect'
import { MessageLog, Renderer } from 'effect/ui'
import { API_PREFIX } from '@template/rpc'

/**
 * Errors, traces, and profiles for the browser. Nothing starts without a DSN,
 * so a clone of the template sends nothing. The Workers continue the browser's
 * trace when it reaches the API.
 */
const DSN = import.meta.env.VITE_SENTRY_DSN
const RELEASE = import.meta.env.VITE_SENTRY_RELEASE

const TRACES_SAMPLE_RATE = 0.1
const PROFILE_SESSION_SAMPLE_RATE = 0.05

export const startSentry = (): void => {
  if (!DSN || !import.meta.env.PROD) return
  Sentry.init({
    dsn: DSN,
    release: RELEASE,
    integrations: [Sentry.browserTracingIntegration(), Sentry.browserProfilingIntegration()],
    tracesSampleRate: TRACES_SAMPLE_RATE,
    profileSessionSampleRate: PROFILE_SESSION_SAMPLE_RATE,
    profileLifecycle: 'trace',
    // Trace headers go to this origin's API only.
    tracePropagationTargets: [`${API_PREFIX}/`],
    initialScope: { tags: { service: 'web' } },
  })
}

/**
 * The runtime logs every failed instance to the message log. This sink reports
 * each one to Sentry and ignores the rest, so a healthy app costs nothing. The
 * message tag says which gesture crashed `update`.
 */
export const crashReporter: Layer.Layer<never> = Layer.succeed(MessageLog.MessageLog, {
  enabled: true,
  record: (entry) => {
    if (!DSN || entry._tag !== 'Failed') return
    Sentry.captureException(Cause.squash(entry.cause), {
      level: 'fatal',
      tags: {
        component: entry.component.definition.name,
        failedIn: entry.in,
        message:
          entry.update !== undefined &&
          typeof entry.update.message === 'object' &&
          entry.update.message !== null &&
          '_tag' in entry.update.message
            ? String(entry.update.message._tag)
            : 'none',
      },
    })
  },
})

/**
 * Effect UI measures update, view, and flush against a budget and calls this
 * only for a phase over it. A healthy frame costs nothing.
 */
export const slowReporter: Layer.Layer<never> = Renderer.slowPhases({
  update: '8 millis',
  view: '16 millis',
  flush: '32 millis',
  onSlow: (slow) => {
    // This callback replaces any console output, so keep a warning in development.
    if (!import.meta.env.PROD) console.warn('Slow', slow.phase, slow.duration)
    if (!DSN) return
    Sentry.metrics.distribution('effect_ui.slow_ms', slow.duration, {
      unit: 'millisecond',
      attributes: { phase: slow.phase },
    })
  },
})

/** Effect spans become Sentry spans. Without a DSN the layer is empty. */
export const tracerLayer: Layer.Layer<never> = DSN ? layerTracer : Layer.empty
