import MultipleChoice from './MultipleChoice/MultipleChoice.jsx'
import MatchPairs from './MatchPairs/MatchPairs.jsx'
import FillTheBlank from './FillTheBlank/FillTheBlank.jsx'
import TrueFalse from './TrueFalse/TrueFalse.jsx'
import OrderSteps from './OrderSteps/OrderSteps.jsx'
import CaseStudy from './CaseStudy/CaseStudy.jsx'
import PromptSimulator from './PromptSimulator/PromptSimulator.jsx'
import SpotTheHallucination from './SpotTheHallucination/SpotTheHallucination.jsx'
import PromptBuilder from './PromptBuilder/PromptBuilder.jsx'
import PromptDiff from './PromptDiff/PromptDiff.jsx'

/**
 * Widget registry
 * ---------------
 * Maps a question `type` string (used in lesson test sets) to its component.
 * Every assessment widget shares the same prop contract
 * (data / mode / onAnswer / feedback), so the TestPage can render any of them
 * interchangeably.
 */
export const widgetRegistry = {
  MultipleChoice,
  MatchPairs,
  FillTheBlank,
  TrueFalse,
  OrderSteps,
  CaseStudy,
  PromptSimulator,
  SpotTheHallucination,
  PromptBuilder,
  PromptDiff,
}

export function getWidget(type) {
  return widgetRegistry[type] ?? null
}
