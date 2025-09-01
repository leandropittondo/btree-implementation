export class BPlusNode<T> {
  keys: T[];
  values?: any[];
  children: BPlusNode<T>[];
  next: BPlusNode<T> | null;
  isLeaf: boolean;
  parent: BPlusNode<T> | null;

  constructor(isLeaf: boolean = true) {
    this.keys = [];
    this.children = [];
    this.next = null;
    this.isLeaf = isLeaf;
    this.parent = null;
    
    if (isLeaf) {
      this.values = [];
    }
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
}

export class BPlusTree<T> {
  private root: BPlusNode<T>;
  private order: number;
  private firstLeaf: BPlusNode<T> | null;

  constructor(order: number = 4) {
    if (order < 3) {
      throw new Error('B+ tree order must be at least 3');
    }
    this.order = order;
    this.root = new BPlusNode<T>(true);
    this.firstLeaf = this.root;
  }

  search(key: T): any | null {
    let current = this.root;
    
    while (!current.isLeaf) {
      const index = current.findKeyIndex(key);
      current = current.children[index];
    }
    
    const index = current.keys.indexOf(key);
    return index !== -1 ? current.values![index] : null;
  }

  insert(key: T, value: any): void {
    if (this.root.isFull(this.order)) {
      const newRoot = new BPlusNode<T>(false);
      newRoot.children.push(this.root);
      this.root.parent = newRoot;
      this.splitChild(newRoot, 0);
      this.root = newRoot;
    }
    this.insertNonFull(this.root, key, value);
  }

  private insertNonFull(node: BPlusNode<T>, key: T, value: any): void {
    if (node.isLeaf) {
      const index = node.findKeyIndex(key);
      
      if (index < node.keys.length && node.keys[index] === key) {
        node.values![index] = value;
      } else {
        node.keys.splice(index, 0, key);
        node.values!.splice(index, 0, value);
      }
    } else {
      const index = node.findKeyIndex(key);
      if (node.children[index].isFull(this.order)) {
        this.splitChild(node, index);
        if (key > node.keys[index]) {
          this.insertNonFull(node.children[index + 1], key, value);
        } else {
          this.insertNonFull(node.children[index], key, value);
        }
      } else {
        this.insertNonFull(node.children[index], key, value);
      }
    }
  }

  private splitChild(parent: BPlusNode<T>, index: number): void {
    const fullChild = parent.children[index];
    const newChild = new BPlusNode<T>(fullChild.isLeaf);
    const midIndex = Math.floor(this.order / 2);

    if (fullChild.isLeaf) {
      newChild.keys = fullChild.keys.splice(midIndex);
      newChild.values = fullChild.values!.splice(midIndex);
      newChild.next = fullChild.next;
      fullChild.next = newChild;
      
      const promotedKey = newChild.keys[0];
      parent.keys.splice(index, 0, promotedKey);
    } else {
      newChild.keys = fullChild.keys.splice(midIndex + 1);
      const promotedKey = fullChild.keys.pop()!;
      newChild.children = fullChild.children.splice(midIndex + 1);
      newChild.children.forEach(child => child.parent = newChild);
      
      parent.keys.splice(index, 0, promotedKey);
    }

    newChild.parent = parent;
    parent.children.splice(index + 1, 0, newChild);
  }

  rangeQuery(startKey: T, endKey: T): { key: T, value: any }[] {
    const results: { key: T, value: any }[] = [];
    
    let current = this.findFirstLeaf();
    while (current && current.keys[0] <= endKey) {
      for (let i = 0; i < current.keys.length; i++) {
        const key = current.keys[i];
        if (key >= startKey && key <= endKey) {
          results.push({ key, value: current.values![i] });
        }
      }
      current = current.next;
    }
    
    return results;
  }

  private findFirstLeaf(): BPlusNode<T> | null {
    let current = this.root;
    while (!current.isLeaf) {
      current = current.children[0];
    }
    return current;
  }

  getAllLeafValues(): { key: T, value: any }[] {
    const results: { key: T, value: any }[] = [];
    let current = this.findFirstLeaf();
    
    while (current) {
      for (let i = 0; i < current.keys.length; i++) {
        results.push({ key: current.keys[i], value: current.values![i] });
      }
      current = current.next;
    }
    
    return results;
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

  print(): void {
    console.log('\n=== B+ Tree Structure ===');
    console.log(`Order: ${this.order}`);
    console.log(`Height: ${this.getHeight()}`);
    this.printNode(this.root, 0);
    console.log('\nLeaf chain:');
    this.printLeafChain();
    console.log('==========================\n');
  }

  private printNode(node: BPlusNode<T>, depth: number): void {
    const indent = '  '.repeat(depth);
    const prefix = depth === 0 ? 'Root: ' : node.isLeaf ? 'Leaf: ' : 'Internal: ';
    
    if (node.isLeaf) {
      const pairs = node.keys.map((key, i) => `${key}:${node.values![i]}`);
      console.log(`${indent}${prefix}[${pairs.join(', ')}]`);
    } else {
      console.log(`${indent}${prefix}[${node.keys.join(', ')}]`);
      for (const child of node.children) {
        this.printNode(child, depth + 1);
      }
    }
  }

  private printLeafChain(): void {
    let current = this.findFirstLeaf();
    const leafData: string[] = [];
    
    while (current) {
      const pairs = current.keys.map((key, i) => `${key}:${current.values![i]}`);
      leafData.push(`[${pairs.join(', ')}]`);
      current = current.next;
    }
    
    console.log(leafData.join(' -> '));
  }
}