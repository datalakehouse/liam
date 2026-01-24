import type { Cardinality } from '@dlh/erd-viewer-schema'
import type { Edge } from '@xyflow/react'

type Data = {
  isHighlighted: boolean
  cardinality: Cardinality
}

export type RelationshipEdgeType = Edge<Data, 'relationship'>
