import { BTree } from '../btree/btree.js';
import { BTreeNode } from '../btree/node.js';

export class BTreeVisualizer<T> {
  private tree: BTree<T>;

  constructor(tree: BTree<T>) {
    this.tree = tree;
  }

  print(): void {
    console.log('\n=== B-Tree Structure ===');
    console.log(`Order: ${this.tree.getOrder()}`);
    console.log(`Height: ${this.tree.getHeight()}`);
    console.log(`Total nodes: ${this.tree.size()}`);
    console.log('\nTree visualization:');
    this.printNode(this.tree.getRoot(), 0);
    console.log('========================\n');
  }

  private printNode(node: BTreeNode<T>, depth: number): void {
    const indent = '  '.repeat(depth);
    const prefix = depth === 0 ? 'Root: ' : node.isLeaf ? 'Leaf: ' : 'Internal: ';
    
    console.log(`${indent}${prefix}[${node.keys.join(', ')}]`);
    
    if (!node.isLeaf) {
      for (const child of node.children) {
        this.printNode(child, depth + 1);
      }
    }
  }

  printLevelOrder(): void {
    const levels = this.tree.levelOrderTraversal();
    console.log('\n=== Level Order Traversal ===');
    levels.forEach((level, index) => {
      console.log(`Level ${index}: [${level.join(', ')}]`);
    });
    console.log('==============================\n');
  }

  printInOrder(): void {
    const keys = this.tree.inorderTraversal();
    console.log('\n=== In-Order Traversal ===');
    console.log(`[${keys.join(', ')}]`);
    console.log('===========================\n');
  }

  generateDotFormat(): string {
    let dot = 'digraph BTree {\n';
    dot += '  node [shape=record];\n';
    dot += '  rankdir=TB;\n\n';
    
    const nodeId = this.generateDotNodes(this.tree.getRoot(), 0);
    dot += this.dotContent;
    dot += '}\n';
    
    return dot;
  }

  private dotContent: string = '';
  private nodeCounter: number = 0;

  private generateDotNodes(node: BTreeNode<T>, nodeId: number): number {
    const currentNodeId = this.nodeCounter++;
    const label = node.keys.join('|');
    
    this.dotContent += `  node${currentNodeId} [label="${label}"];\n`;
    
    if (!node.isLeaf) {
      for (let i = 0; i < node.children.length; i++) {
        const child = node.children[i];
        if (child) {
          const childId = this.generateDotNodes(child, currentNodeId);
          this.dotContent += `  node${currentNodeId} -> node${childId};\n`;
        }
      }
    }
    
    return currentNodeId;
  }

  exportToDot(filename: string): void {
    const fs = require('fs');
    const dotContent = this.generateDotFormat();
    fs.writeFileSync(filename, dotContent);
    console.log(`Tree exported to ${filename}`);
  }
}