import { BTree } from '../src/btree/btree.js';
import { BTreeVisualizer } from '../src/visualization/visualizer.js';
import { BTreeBenchmark } from '../src/benchmarks/benchmark.js';
import { BPlusTree } from '../src/variants/bplus-tree.js';

function demonstrateBTree() {
  console.log('=== B-Tree Demo ===\n');
  
  const btree = new BTree<number>(5);
  const visualizer = new BTreeVisualizer(btree);
  
  console.log('1. Creating B-tree of order 5...');
  visualizer.print();
  
  console.log('2. Inserting values: 10, 20, 5, 6, 12, 30, 7, 17...');
  [10, 20, 5, 6, 12, 30, 7, 17].forEach(val => btree.insert(val));
  visualizer.print();
  
  console.log('3. Searching for value 12...');
  const found = btree.search(12);
  console.log(found ? 'Found!' : 'Not found');
  
  console.log('4. In-order traversal:');
  visualizer.printInOrder();
  
  console.log('5. Level-order traversal:');
  visualizer.printLevelOrder();
  
  console.log('6. Deleting value 6...');
  btree.delete(6);
  visualizer.print();
  
  console.log('7. Deleting value 10...');
  btree.delete(10);
  visualizer.print();
}

function demonstrateBPlusTree() {
  console.log('=== B+ Tree Demo ===\n');
  
  const bplusTree = new BPlusTree<number>(4);
  
  console.log('1. Creating B+ tree of order 4...');
  console.log('2. Inserting key-value pairs...');
  
  const data = [
    { key: 10, value: 'Apple' },
    { key: 20, value: 'Banana' },
    { key: 5, value: 'Cherry' },
    { key: 6, value: 'Date' },
    { key: 12, value: 'Elderberry' },
    { key: 30, value: 'Fig' },
    { key: 7, value: 'Grape' },
    { key: 17, value: 'Honeydew' }
  ];
  
  data.forEach(({ key, value }) => {
    bplusTree.insert(key, value);
    console.log(`Inserted: ${key} -> ${value}`);
  });
  
  bplusTree.print();
  
  console.log('3. Range query (5 to 15):');
  const rangeResults = bplusTree.rangeQuery(5, 15);
  rangeResults.forEach(({ key, value }) => {
    console.log(`  ${key} -> ${value}`);
  });
  
  console.log('4. All leaf values:');
  const allValues = bplusTree.getAllLeafValues();
  allValues.forEach(({ key, value }) => {
    console.log(`  ${key} -> ${value}`);
  });
}

function runPerformanceBenchmarks() {
  console.log('=== Performance Benchmarks ===\n');
  
  const benchmark = new BTreeBenchmark<number>(5);
  benchmark.runComprehensiveBenchmark([100, 1000, 5000]);
  
  console.log('=== Order Comparison ===\n');
  benchmark.compareTreeOrders([3, 5, 10, 20], 2000);
}

function main() {
  console.log('B-Tree Implementation Demo\n');
  
  demonstrateBTree();
  demonstrateBPlusTree();
  runPerformanceBenchmarks();
  
  console.log('Demo completed!');
}

if (import.meta.main) {
  main();
}