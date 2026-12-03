import { Schema } from 'effect'
import { UiSchema } from 'effect/ui'
import { Head } from 'effect/ui'
import { Html } from 'effect/ui/html'

export const Message = UiSchema.TaggedEnum({
  ClickedContinue: {},
})
export type Message = typeof Message.Type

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
      .class('page')
      .children(
        h.p.class('eyebrow').children('EFFECT · EFFECT UI · CLOUDFLARE'),
        h.h1.children('Your application starts here.'),
        h.p
          .class('description')
          .children(
            model.ready
              ? 'The web app is ready for your product domains.'
              : 'The web and API Workers are separate apps, composed by Alchemy.',
          ),
        h.section
          .class('card')
          .children(
            h.h2.children('A clean starting point'),
            h.p.children('Use the RPC client in platform/rpc.ts to load data from the API Worker.'),
            model.ready
              ? h.p
                  .class('status')
                  .attr('role', 'status')
                  .attr('aria-live', 'polite')
                  .children('Message handled. The update function returned a new model.')
              : h.button
                  .class('action')
                  .attr('type', 'button')
                  .on('click', Message.ClickedContinue())
                  .children('Run the update loop'),
          ),
      ),
})
