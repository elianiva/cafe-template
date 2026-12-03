import { Schema } from 'effect'
import { UiSchema } from 'effect/ui'
import { Head } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { css } from '#styled-system/css'

export const Message = UiSchema.TaggedEnum({
  ClickedContinue: {},
})
export type Message = typeof Message.Type

export const styles = {
  page: css({
    display: 'flex',
    minH: '100vh',
    flexDirection: 'column',
    justifyContent: 'center',
    gap: '4',
    w: 'min(100% - 3rem, 48rem)',
    mx: 'auto',
    py: '16',
  }),
  eyebrow: css({
    my: '0.8rem',
    color: 'muted',
    fontFamily: 'mono',
    fontSize: '0.8rem',
    letterSpacing: '0.12em',
  }),
  title: css({
    maxW: '14ch',
    fontSize: 'clamp(2.5rem, 8vw, 4.5rem)',
    fontWeight: 'bold',
    lineHeight: '1.02',
    letterSpacing: '-0.05em',
  }),
  description: css({
    maxW: '42rem',
    my: '1.1rem',
    color: 'muted',
    fontSize: '1.1rem',
    lineHeight: '1.6',
  }),
  card: css({
    mt: '4',
    p: '6',
    border: '1px solid',
    borderColor: 'line',
    borderRadius: '1rem',
    bg: 'white',
    boxShadow: '0 1rem 2.5rem rgb(23 32 51 / 6%)',
  }),
  cardTitle: css({ mb: '0.83em', fontSize: '1.5rem', fontWeight: 'bold' }),
  cardText: css({ mt: '4', color: 'muted', lineHeight: '1.6' }),
  action: css({
    mt: '1.25rem',
    px: '1.1rem',
    py: '0.65rem',
    border: '1px solid',
    borderColor: 'ink',
    borderRadius: '0.6rem',
    bg: 'ink',
    color: 'canvas',
    fontSize: '0.95rem',
    fontWeight: 'semibold',
    cursor: 'pointer',
    transition: 'background 120ms ease, transform 120ms ease',
    _hover: { bg: 'inkHover', borderColor: 'inkHover' },
    _active: { transform: 'translateY(1px)' },
    _focusVisible: { outline: '2px solid', outlineColor: 'ink', outlineOffset: '2px' },
  }),
  status: css({
    mt: '4',
    pl: '0.9rem',
    borderLeft: '2px solid',
    borderColor: 'ink',
    fontFamily: 'mono',
    fontSize: '0.85rem',
  }),
}

export const Main = Html.component({
  name: 'Main',
  props: Schema.Struct({}),
  model: Schema.Struct({ ready: Schema.Boolean }),
  message: Message,
}).make({
  init: () => ({ ready: false }),
  update: {
    ClickedContinue: ($) => $.evolve({ ready: true }),
  },
  head: () => [Head.title('Effect UI template')],
  view: (h, model) =>
    h.main
      .class(styles.page)
      .children(
        h.p.class(styles.eyebrow).children('EFFECT · EFFECT UI · CLOUDFLARE'),
        h.h1.class(styles.title).children('Your application starts here.'),
        h.p
          .class(styles.description)
          .children(
            model.ready
              ? 'The web app is ready for your product domains.'
              : 'The web and API Workers are separate apps, composed by Alchemy.',
          ),
        h.section
          .class(styles.card)
          .children(
            h.h2.class(styles.cardTitle).children('A clean starting point'),
            h.p
              .class(styles.cardText)
              .children('Use the RPC client in platform/rpc.ts to load data from the API Worker.'),
            model.ready
              ? h.p
                  .class(styles.status)
                  .attr('role', 'status')
                  .attr('aria-live', 'polite')
                  .children('Message handled. The update function returned a new model.')
              : h.button
                  .class(styles.action)
                  .attr('type', 'button')
                  .on('click', Message.ClickedContinue())
                  .children('Run the update loop'),
          ),
      ),
})
