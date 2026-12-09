/*
 * "Walk through a factory" on the Manufacturing page (owner request 2026-12-09). An illustrative plant that
 * machines and assembles a product, shown as five stations in the order a part travels. Each station names the
 * question an industrial engineer asks there and links to existing lessons and simulators only;
 * factoryWalk.test.ts checks every id.
 */

export interface Station {
  id: string
  name: string
  icon: string
  /** What physically happens here, in one or two sentences. */
  does: string
  /** The question an industrial engineer asks at this station. */
  question: string
  /** Lesson ids (domain.id) for the ideas used here. */
  lessons: string[]
  /** Simulator id to try, from src/sims/registry.ts. */
  sim: string
}

export const STATIONS: Station[] = [
  {
    id: 'receiving', name: 'Receiving', icon: 'dock',
    does: 'Trucks deliver raw material and bought-in parts. Each lot is counted, checked against the order and put away.',
    question: 'How much should we order, how often, and how many units of each lot do we inspect?',
    lessons: ['or.eoq', 'scm.safety-stock', 'scm.abc', 'lean.kanban', 'quality.aql'],
    sim: 'inventory',
  },
  {
    id: 'machining', name: 'Machining', icon: 'gear',
    does: 'CNC machines cut, drill and form the parts, following the routing written for each part number.',
    question: 'How much of each machine’s time actually produces good parts, and how fast can we change over?',
    lessons: ['automation.cnc', 'automation.cam-toolpath', 'manufacturing.routing', 'lean.oee', 'lean.smed'],
    sim: 'oee',
  },
  {
    id: 'assembly', name: 'Assembly', icon: 'wrench',
    does: 'People and fixtures join the parts into the finished product on a paced line, one station after another.',
    question: 'Can the line keep up with customer demand, and is the work safe and the same every time?',
    lessons: ['lean.takt-time', 'lean.line-balancing', 'lean.standard-work', 'lean.poka-yoke', 'ergo.niosh'],
    sim: 'line-balancing',
  },
  {
    id: 'inspection', name: 'Inspection', icon: 'inspect',
    does: 'Parts and products are measured and tested against the drawing before they can ship.',
    question: 'Is the process stable, can it meet the tolerance, and can we trust the gauge?',
    lessons: ['quality.control-chart', 'quality.cpk', 'quality.gage-rr', 'quality.aql'],
    sim: 'control-chart',
  },
  {
    id: 'shipping', name: 'Shipping', icon: 'box',
    does: 'Finished goods are stored, picked for each order, packed and loaded onto outbound trucks.',
    question: 'How long does an order take from the customer’s click to the truck, and how do we pick it fastest?',
    lessons: ['scm.warehouse', 'scm.picking', 'scm.cross-docking', 'lean.lead-time', 'lean.littles-law'],
    sim: 'factory',
  },
]

/** Ideas that span the whole plant rather than one station. */
export const WHOLE_PLANT = { lessons: ['manufacturing.bom', 'manufacturing.mrp', 'lean.toc', 'lean.wip'], sim: 'factory' }
