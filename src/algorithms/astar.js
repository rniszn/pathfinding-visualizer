// src/algorithms/astar.js

export function aStar(grid, startNode, finishNode) {
  const visitedNodesInOrder = [];
  const unvisitedNodes = [];
  
  startNode.distance = 0;
  startNode.fCost = 0; // Total cost (distance from start + heuristic distance to finish)
  unvisitedNodes.push(startNode);

  while (unvisitedNodes.length > 0) {
    unvisitedNodes.sort((a, b) => a.fCost - b.fCost);
    const currentNode = unvisitedNodes.shift();

    if (currentNode.isWall) continue;
    if (currentNode.distance === Infinity) return visitedNodesInOrder;

    currentNode.isVisited = true;
    visitedNodesInOrder.push(currentNode);

    if (currentNode === finishNode) return visitedNodesInOrder;

    const unvisitedNeighbors = getUnvisitedNeighbors(currentNode, grid);
    for (const neighbor of unvisitedNeighbors) {
      const tentativeDistance = currentNode.distance + 1;
      
      if (tentativeDistance < neighbor.distance) {
        neighbor.previousNode = currentNode;
        neighbor.distance = tentativeDistance;
        
        // The Heuristic: Manhattan Distance (raw grid distance to target)
        const heuristic = Math.abs(neighbor.row - finishNode.row) + Math.abs(neighbor.col - finishNode.col);
        neighbor.fCost = neighbor.distance + heuristic;
        
        if (!unvisitedNodes.includes(neighbor)) {
          unvisitedNodes.push(neighbor);
        }
      }
    }
  }
  return visitedNodesInOrder;
}

function getUnvisitedNeighbors(node, grid) {
  const neighbors = [];
  const { col, row } = node;
  if (row > 0) neighbors.push(grid[row - 1][col]);
  if (row < grid.length - 1) neighbors.push(grid[row + 1][col]);
  if (col > 0) neighbors.push(grid[row][col - 1]);
  if (col < grid[0].length - 1) neighbors.push(grid[row][col + 1]);
  return neighbors.filter(neighbor => !neighbor.isVisited);
}