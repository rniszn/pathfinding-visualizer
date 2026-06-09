// src/algorithms/bfs.js

export function bfs(grid, startNode, finishNode) {
  const visitedNodesInOrder = [];
  const unvisitedNodesQueue = [];
  
  unvisitedNodesQueue.push(startNode);
  startNode.isVisited = true;

  while (unvisitedNodesQueue.length > 0) {
    // 1. Pop the first node from the queue
    const currentNode = unvisitedNodesQueue.shift();

    // 2. If it's a wall, skip it
    if (currentNode.isWall) continue;

    // 3. Track it for the animation tomorrow
    visitedNodesInOrder.push(currentNode);

    // 4. Target Acquired! Return our animation array
    if (currentNode === finishNode) return visitedNodesInOrder;

    // 5 & 6. Explore and queue the neighbors
    const unvisitedNeighbors = getUnvisitedNeighbors(currentNode, grid);
    for (const neighbor of unvisitedNeighbors) {
      neighbor.isVisited = true;
      neighbor.previousNode = currentNode;
      unvisitedNodesQueue.push(neighbor);
    }
  }

  // Returns whatever we explored if there is no valid path (trapped by walls)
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

// THE PATH TRACKER: Works backward from the finish node
export function getNodesInShortestPathOrder(finishNode) {
  const nodesInShortestPathOrder = [];
  let currentNode = finishNode;
  
  // Keep jumping back until we hit the start node (which has no previousNode)
  while (currentNode !== null) {
    nodesInShortestPathOrder.unshift(currentNode); // Adds to the front of the array
    currentNode = currentNode.previousNode;
  }
  return nodesInShortestPathOrder;
}