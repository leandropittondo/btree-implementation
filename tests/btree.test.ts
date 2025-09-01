import { test, expect, describe } from 'bun:test';
import { BTree } from '../src/btree/btree.js';

describe('BTree', () => {
  test('should create empty tree', () => {
    const tree = new BTree<number>(3);
    expect(tree.getOrder()).toBe(3);
    expect(tree.size()).toBe(0);
  });

  test('should insert and search single element', () => {
    const tree = new BTree<number>(3);
    tree.insert(10);
    
    expect(tree.search(10)).toBeTruthy();
    expect(tree.search(5)).toBeNull();
    expect(tree.size()).toBe(1);
  });

  test('should insert multiple elements and maintain order', () => {
    const tree = new BTree<number>(3);
    const values = [10, 5, 15, 3, 7, 12, 18];
    
    values.forEach(val => tree.insert(val));
    
    const inOrder = tree.inorderTraversal();
    const sortedValues = [...values].sort((a, b) => a - b);
    expect(inOrder).toEqual(sortedValues);
  });

  test('should handle node splitting correctly', () => {
    const tree = new BTree<number>(3);
    
    [1, 2, 3, 4, 5].forEach(val => tree.insert(val));
    
    expect(tree.getHeight()).toBeGreaterThan(0);
    expect(tree.inorderTraversal()).toEqual([1, 2, 3, 4, 5]);
  });

  test('should delete leaf elements', () => {
    const tree = new BTree<number>(3);
    [10, 5, 15, 3, 7, 12, 18].forEach(val => tree.insert(val));
    
    expect(tree.delete(7)).toBe(true);
    expect(tree.search(7)).toBeNull();
    expect(tree.inorderTraversal()).toEqual([3, 5, 10, 12, 15, 18]);
  });

  test('should delete internal elements', () => {
    const tree = new BTree<number>(3);
    [10, 5, 15, 3, 7, 12, 18, 1, 4, 6, 8].forEach(val => tree.insert(val));
    
    expect(tree.delete(5)).toBe(true);
    expect(tree.search(5)).toBeNull();
    
    const result = tree.inorderTraversal();
    expect(result).toEqual([1, 3, 4, 6, 7, 8, 10, 12, 15, 18]);
  });

  test('should return false when deleting non-existent key', () => {
    const tree = new BTree<number>(3);
    [10, 5, 15].forEach(val => tree.insert(val));
    
    expect(tree.delete(99)).toBe(false);
    expect(tree.inorderTraversal()).toEqual([5, 10, 15]);
  });

  test('should handle different data types', () => {
    const tree = new BTree<string>(4);
    const words = ['apple', 'banana', 'cherry', 'date', 'elderberry'];
    
    words.forEach(word => tree.insert(word));
    
    expect(tree.search('cherry')).toBeTruthy();
    expect(tree.inorderTraversal()).toEqual(words.sort());
  });

  test('should maintain tree properties after multiple operations', () => {
    const tree = new BTree<number>(4);
    const operations = [
      { op: 'insert', val: 10 },
      { op: 'insert', val: 20 },
      { op: 'insert', val: 5 },
      { op: 'delete', val: 10 },
      { op: 'insert', val: 15 },
      { op: 'insert', val: 25 },
      { op: 'delete', val: 5 }
    ];
    
    operations.forEach(({ op, val }) => {
      if (op === 'insert') {
        tree.insert(val);
      } else {
        tree.delete(val);
      }
    });
    
    const result = tree.inorderTraversal();
    expect(result).toEqual([15, 20, 25]);
    expect(result).toEqual([...result].sort((a, b) => a - b));
  });
});