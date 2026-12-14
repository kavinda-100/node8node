"use client";

import { useCallback } from "react";
import {
  ReactFlow,
  addEdge,
  useNodesState,
  useEdgesState,
  MiniMap,
  Background,
  Controls,
  type Node,
  type Edge,
  type OnConnect,
  Panel,
} from "@xyflow/react";
import { useTheme } from "next-themes";
import { nodeComponents } from "@/components/nodes/node-components";
import { AddEditorNodeButton } from "@/components/workflows/add-editor-node-button";
import { useEditorCanvasStateStore } from "@/store/workflows/use-editor-canvas-state";

// const nodeDefaults = {
//   sourcePosition: Position.Right,
//   targetPosition: Position.Left,
// };
//
// const initialNodes: Node[] = [
//   {
//     id: "A",
//     type: "input",
//     position: { x: 0, y: 150 },
//     data: { label: "A" },
//     ...nodeDefaults,
//   },
//   {
//     id: "B",
//     position: { x: 250, y: 0 },
//     data: { label: "B" },
//     ...nodeDefaults,
//   },
//   {
//     id: "C",
//     position: { x: 250, y: 150 },
//     data: { label: "C" },
//     ...nodeDefaults,
//   },
//   {
//     id: "D",
//     position: { x: 250, y: 300 },
//     data: { label: "D" },
//     ...nodeDefaults,
//   },
// ];
//
// const initialEdges: Edge[] = [
//   {
//     id: "A-B",
//     source: "A",
//     target: "B",
//   },
//   {
//     id: "A-C",
//     source: "A",
//     target: "C",
//   },
//   {
//     id: "A-D",
//     source: "A",
//     target: "D",
//   },
// ];

type EditorProps = {
  initialNodes: Node[];
  initialEdges: Edge[];
};

const Editor = ({ initialEdges, initialNodes }: EditorProps) => {
  const { resolvedTheme } = useTheme();
  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const { setReactFlowInstance } = useEditorCanvasStateStore();

  const onConnect: OnConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [setEdges],
  );

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      nodeTypes={nodeComponents}
      onInit={(instance) => setReactFlowInstance(instance)}
      fitView
      forceColorMode={resolvedTheme === "dark" ? "dark" : "light"}
      // proOptions={{
      //   hideAttribution: true,
      // }}
      snapGrid={[10, 10]}
      snapToGrid={true}
      panOnScroll={true}
    >
      <MiniMap />
      <Background />
      <Controls />
      <Panel position={"top-right"}>
        <AddEditorNodeButton />
      </Panel>
    </ReactFlow>
  );
};
export default Editor;
