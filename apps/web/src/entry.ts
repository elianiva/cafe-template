import { Effect, Layer } from 'effect'
import { BrowserHost } from 'effect/ui/html'
import { Main } from './app/main.ts'
import { ApiRpc } from './platform/rpc.ts'
import { crashReporter, slowReporter, startSentry, tracerLayer } from './platform/sentry.ts'
import './styles.css'

// First, so errors while the app boots are caught too.
startSentry()

const App = Layer.suspend(() =>
  BrowserHost.mount(Main, {}, document.getElementById('root')!, {
    fallback: (_failure, h) =>
      h.main
        .class('page')
        .children(
          h.h1.children('Something went wrong.'),
          h.p.children('Reload the page to retry.'),
        ),
  }),
)

Layer.mergeAll(App, ApiRpc.layer, tracerLayer, crashReporter, slowReporter).pipe(
  Layer.launch,
  Effect.runFork,
)
