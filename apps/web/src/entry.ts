import { Effect, Layer } from 'effect'
import { BrowserHost } from 'effect/ui/html'
import { Main, styles } from './app/main.ts'
import { ApiRpc } from './platform/rpc.ts'
import { crashReporter, slowReporter, startSentry, tracerLayer } from './platform/sentry.ts'
import './styles.css'

// First, so errors while the app boots are caught too.
startSentry()

// A deploy replaces the hashed chunks, so a page loaded before it can fail to import one.
// Reload once per session to fetch the new ones.
addEventListener('vite:preloadError', () => {
  if (sessionStorage.getItem('chunk-reload') !== null) return
  sessionStorage.setItem('chunk-reload', '1')
  location.reload()
})

const root = document.getElementById('root')
if (root === null) throw new Error('Missing #root element')

const App = Layer.suspend(() =>
  BrowserHost.mount(Main, {}, root, {
    fallback: (_failure, h) =>
      h.main
        .class(styles.page)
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
