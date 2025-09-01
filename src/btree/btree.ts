import { BTreeNode } from './node.js';

export class BTree<T> {
  private root: BTreeNode<T>;
  private order: number;

  constructor(order: number = 3) {
    if (order < 3) {
      throw new Error('B-tree order must be at least 3');
    }
    this.order = order;
    this.root = new BTreeNode<T>(true);
  }

  getRoot(): BTreeNode<T> {
    return this.root;
  }

  getOrder(): number {
    return this.order;
  }

  search(key: T): BTreeNode<T> | null {
    return this.searchHelper(this.root, key);
  }

  private searchHelper(node: BTreeNode<T>, key: T): BTreeNode<T> | null {
    const index = node.findKeyIndex(key);
    
    if (index < node.keys.length && node.keys[index] === key) {
      return node;
    }
    
    if (node.isLeaf) {
      return null;
    }
    
    const child = node.children[index];
    if (!child) {
      return null;
    }
    return this.searchHelper(child, key);
  }

  insert(key: T): void {
    if (this.root.isFull(this.order)) {
      const newRoot = new BTreeNode<T>(false);
      newRoot.children.push(this.root);
      this.root.parent = newRoot;
      this.splitChild(newRoot, 0);
      this.root = newRoot;
    }
    this.insertNonFull(this.root, key);
  }

  private insertNonFull(node: BTreeNode<T>, key: T): void {
    if (node.isLeaf) {
      node.insertKey(key);
    } else {
      const index = node.findKeyIndex(key);
      const child = node.children[index];
      if (child && child.isFull(this.order)) {
        this.splitChild(node, index);
        if (key > node.keys[index]) {
          this.insertNonFull(node.children[index + 1], key);
        } else {
          this.insertNonFull(node.children[index], key);
        }
      } else if (child) {
        this.insertNonFull(child, key);
      }
    }
  }

  private splitChild(parent: BTreeNode<T>, index: number): void {
    const fullChild = parent.children[index];
    const newChild = new BTreeNode<T>(fullChild.isLeaf);
    const midIndex = Math.floor(this.order / 2);

    newChild.keys = fullChild.keys.splice(midIndex + 1);
    const midKey = fullChild.keys.pop()!;

    if (!fullChild.isLeaf) {
      newChild.children = fullChild.children.splice(midIndex + 1);
      newChild.children.forEach(child => child.parent = newChild);
    }

    parent.keys.splice(index, 0, midKey);
    parent.addChild(newChild, index + 1);
  }

  delete(key: T): boolean {
    const result = this.deleteHelper(this.root, key);
    
    if (this.root.keys.length === 0 && !this.root.isLeaf) {
      this.root = this.root.children[0];
      this.root.parent = null;
    }
    
    return result;
  }

  private deleteHelper(node: BTreeNode<T>, key: T): boolean {
    const index = node.findKeyIndex(key);
    
    if (index < node.keys.length && node.keys[index] === key) {
      if (node.isLeaf) {
        node.removeKey(key);
        return true;
      } else {
        return this.deleteFromInternalNode(node, index);
      }
    } else if (!node.isLeaf) {
      const shouldDeleteFromSubtree = this.deleteHelper(node.children[index], key);
      if (shouldDeleteFromSubtree) {
        this.fixAfterDeletion(node, index);
      }
      return shouldDeleteFromSubtree;
    }
    
    return false;
  }

  private deleteFromInternalNode(node: BTreeNode<T>, index: number): boolean {
    const key = node.keys[index];
    const leftChild = node.children[index];
    const rightChild = node.children[index + 1];
    const minKeys = Math.floor(this.order / 2) - 1;

    if (leftChild.keys.length > minKeys) {
      const predecessor = this.getPredecessor(leftChild);
      node.keys[index] = predecessor;
      return this.deleteHelper(leftChild, predecessor);
    } else if (rightChild.keys.length > minKeys) {
      const successor = this.getSuccessor(rightChild);
      node.keys[index] = successor;
      return this.deleteHelper(rightChild, successor);
    } else {
      this.mergeChildren(node, index);
      return this.deleteHelper(leftChild, key);
    }
  }

  private getPredecessor(node: BTreeNode<T>): T {
    while (!node.isLeaf) {
      node = node.children[node.children.length - 1];
    }
    return node.keys[node.keys.length - 1];
  }

  private getSuccessor(node: BTreeNode<T>): T {
    while (!node.isLeaf) {
      node = node.children[0];
    }
    return node.keys[0];
  }

  private mergeChildren(parent: BTreeNode<T>, index: number): void {
    const leftChild = parent.children[index];
    const rightChild = parent.children[index + 1];
    const mergedKey = parent.keys[index];

    leftChild.keys.push(mergedKey);
    leftChild.keys.push(...rightChild.keys);
    
    if (!leftChild.isLeaf) {
      leftChild.children.push(...rightChild.children);
      rightChild.children.forEach(child => child.parent = leftChild);
    }

    parent.keys.splice(index, 1);
    parent.removeChild(index + 1);
  }

  private fixAfterDeletion(parent: BTreeNode<T>, childIndex: number): void {
    const child = parent.children[childIndex];
    const minKeys = Math.floor(this.order / 2) - 1;

    if (child.keys.length >= minKeys) {
      return;
    }

    if (childIndex > 0 && parent.children[childIndex - 1].keys.length > minKeys) {
      this.borrowFromLeftSibling(parent, childIndex);
    } else if (childIndex < parent.children.length - 1 && parent.children[childIndex + 1].keys.length > minKeys) {
      this.borrowFromRightSibling(parent, childIndex);
    } else {
      if (childIndex > 0) {
        this.mergeChildren(parent, childIndex - 1);
      } else {
        this.mergeChildren(parent, childIndex);
      }
    }
  }

  private borrowFromLeftSibling(parent: BTreeNode<T>, childIndex: number): void {
    const child = parent.children[childIndex];
    const leftSibling = parent.children[childIndex - 1];

    child.keys.unshift(parent.keys[childIndex - 1]);
    parent.keys[childIndex - 1] = leftSibling.keys.pop()!;

    if (!child.isLeaf) {
      const borrowedChild = leftSibling.children.pop()!;
      borrowedChild.parent = child;
      child.children.unshift(borrowedChild);
    }
  }

  private borrowFromRightSibling(parent: BTreeNode<T>, childIndex: number): void {
    const child = parent.children[childIndex];
    const rightSibling = parent.children[childIndex + 1];

    child.keys.push(parent.keys[childIndex]);
    parent.keys[childIndex] = rightSibling.keys.shift()!;

    if (!child.isLeaf) {
      const borrowedChild = rightSibling.children.shift()!;
      borrowedChild.parent = child;
      child.children.push(borrowedChild);
    }
  }

  inorderTraversal(): T[] {
    const result: T[] = [];
    this.inorderHelper(this.root, result);
    return result;
  }

  private inorderHelper(node: BTreeNode<T>, result: T[]): void {
    for (let i = 0; i < node.keys.length; i++) {
      if (!node.isLeaf) {
        this.inorderHelper(node.children[i], result);
      }
      result.push(node.keys[i]);
    }
    
    if (!node.isLeaf) {
      this.inorderHelper(node.children[node.keys.length], result);
    }
  }

  levelOrderTraversal(): T[][] {
    const result: T[][] = [];
    const queue: { node: BTreeNode<T>, level: number }[] = [{ node: this.root, level: 0 }];

    while (queue.length > 0) {
      const { node, level } = queue.shift()!;
      
      if (!result[level]) {
        result[level] = [];
      }
      
      result[level].push(...node.keys);
      
      if (!node.isLeaf) {
        node.children.forEach(child => {
          queue.push({ node: child, level: level + 1 });
        });
      }
    }
    
    return result;
  }

  getHeight(): number {
    let height = 0;
    let current = this.root;
    
    while (!current.isLeaf) {
      height++;
      current = current.children[0];
    }
    
    return height;
  }

  size(): number {
    return this.sizeHelper(this.root);
  }

  private sizeHelper(node: BTreeNode<T>): number {
    let count = node.keys.length;
    
    if (!node.isLeaf) {
      for (const child of node.children) {
        count += this.sizeHelper(child);
      }
    }
    
    return count;
  }
}