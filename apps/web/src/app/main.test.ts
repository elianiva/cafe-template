import { Story } from 'effect/ui/testing'
import { expect, test } from 'vitest'
import { Main, Message } from './main.ts'

test('the starter app updates its model through a message', () => {
  const story = Story.start(Main, {})
  expect(story.model.ready).toBe(false)

  story.send(Message.ClickedContinue())

  expect(story.model.ready).toBe(true)
})
