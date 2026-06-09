// src/algorithms/dfs.js

export function dfs(grid, startNode, finishNode) {
  const visitedNodesInOrder = [];
  const unvisitedNodesStack = [];
  
  unvisitedNodesStack.push(startNode);

  while (unvisitedNodesStack.length > 0) {
    // LIFO (Last In, First Out) - this is what makes it dive deep!
    const currentNode = unvisitedNodesStack.pop();

    if (currentNode.isWall) continue;
    
    // Prevent infinite loops by skipping already visited nodes
    if (currentNode.isVisited) continue; 

    currentNode.isVisited = true;
    visitedNodesInOrder.push(currentNode);

    if (currentNode === finishNode) return visitedNodesInOrder;

    const unvisitedNeighbors = getUnvisitedNeighbors(currentNode, grid);
    // Push neighbors to the stack
    for (const neighbor of unvisitedNeighbors) {
      neighbor.previousNode = currentNode;
      unvisitedNodesStack.push(neighbor);
    }
  }
  return visitedNodesInOrder;
}

function getUnvisitedNeighbors(node, grid) {
  const neighbors = [];
  const { col, row } = node;
  if (row > 0) neighbors.push(grid[row - 1][col]);
  if (col < grid[0].length - 1) neighbors.push(grid[row][col + 1]);
  if (row < grid.length - 1) neighbors.push(grid[row + 1][col]);
  if (col > 0) neighbors.push(grid[row][col - 1]);
  return neighbors.filter(neighbor => !neighbor.isVisited);
}