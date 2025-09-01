export class BTreeNode<T> {
  keys: T[];
  children: BTreeNode<T>[];
  isLeaf: boolean;
  parent: BTreeNode<T> | null;

  constructor(isLeaf: boolean = true) {
    this.keys = [];
    this.children = [];
    this.isLeaf = isLeaf;
    this.parent = null;
  }

  isFull(order: number): boolean {
    return this.keys.length >= order - 1;
  }

  findKeyIndex(key: T): number {
    let index = 0;
    while (index < this.keys.length && this.keys[index] < key) {
      index++;
    }
    return index;
  }

  insertKey(key: T): void {
    const index = this.findKeyIndex(key);
    this.keys.splice(index, 0, key);
  }

  removeKey(key: T): boolean {
    const index = this.keys.indexOf(key);
    if (index !== -1) {
      this.keys.splice(index, 1);
      return true;
    }
    return false;
  }

  addChild(child: BTreeNode<T>, index: number): void {
    child.parent = this;
    this.children.splice(index, 0, child);
  }

  removeChild(index: number): BTreeNode<T> | undefined {
    const child = this.children.splice(index, 1)[0];
    if (child) {
      child.parent = null;
    }
    return child;
  }
}