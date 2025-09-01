import { BTree } from '../btree/btree.js';

export interface BenchmarkResult {
  operation: string;
  dataSize: number;
  timeMs: number;
  operationsPerSecond: number;
}

export class BTreeBenchmark<T> {
  private tree: BTree<T>;

  constructor(order: number = 5) {
    this.tree = new BTree<T>(order);
  }

  benchmarkInserts(data: T[]): BenchmarkResult {
    const startTime = performance.now();
    
    for (const item of data) {
      this.tree.insert(item);
    }
    
    const endTime = performance.now();
    const timeMs = endTime - startTime;
    
    return {
      operation: 'insert',
      dataSize: data.length,
      timeMs,
      operationsPerSecond: Math.round((data.length / timeMs) * 1000)
    };
  }

  benchmarkSearches(searchKeys: T[]): BenchmarkResult {
    const startTime = performance.now();
    
    for (const key of searchKeys) {
      this.tree.search(key);
    }
    
    const endTime = performance.now();
    const timeMs = endTime - startTime;
    
    return {
      operation: 'search',
      dataSize: searchKeys.length,
      timeMs,
      operationsPerSecond: Math.round((searchKeys.length / timeMs) * 1000)
    };
  }

  benchmarkDeletes(deleteKeys: T[]): BenchmarkResult {
    const startTime = performance.now();
    
    for (const key of deleteKeys) {
      this.tree.delete(key);
    }
    
    const endTime = performance.now();
    const timeMs = endTime - startTime;
    
    return {
      operation: 'delete',
      dataSize: deleteKeys.length,
      timeMs,
      operationsPerSecond: Math.round((deleteKeys.length / timeMs) * 1000)
    };
  }

  runComprehensiveBenchmark(sizes: number[] = [100, 1000, 10000]): void {
    console.log('\n=== B-Tree Performance Benchmark ===');
    console.log(`Tree Order: ${this.tree.getOrder()}\n`);

    for (const size of sizes) {
      console.log(`\n--- Dataset Size: ${size} ---`);
      
      // Generate test data
      const data = this.generateRandomData(size);
      const searchKeys = data.slice(0, Math.min(size, 1000)); // Limit search operations
      const deleteKeys = data.slice(0, Math.floor(size / 2));

      // Fresh tree for each size
      this.tree = new BTree<T>(this.tree.getOrder());

      // Benchmark insertions
      const insertResult = this.benchmarkInserts([...data]);
      this.printResult(insertResult);

      // Benchmark searches
      const searchResult = this.benchmarkSearches([...searchKeys]);
      this.printResult(searchResult);

      // Benchmark deletions
      const deleteResult = this.benchmarkDeletes([...deleteKeys]);
      this.printResult(deleteResult);

      console.log(`Final tree height: ${this.tree.getHeight()}`);
      console.log(`Remaining nodes: ${this.tree.size()}`);
    }
    
    console.log('\n=====================================\n');
  }

  private generateRandomData(size: number): T[] {
    const data: T[] = [];
    for (let i = 0; i < size; i++) {
      data.push(Math.floor(Math.random() * size * 2) as T);
    }
    return data;
  }

  private printResult(result: BenchmarkResult): void {
    console.log(`${result.operation.toUpperCase()}: ${result.timeMs.toFixed(2)}ms | ${result.operationsPerSecond.toLocaleString()} ops/sec`);
  }

  compareTreeOrders(orders: number[], dataSize: number = 1000): void {
    console.log('\n=== B-Tree Order Comparison ===');
    console.log(`Dataset Size: ${dataSize}\n`);

    const data = this.generateRandomData(dataSize);
    
    for (const order of orders) {
      console.log(`\n--- Order ${order} ---`);
      const benchmark = new BTreeBenchmark<T>(order);
      
      const insertResult = benchmark.benchmarkInserts([...data]);
      benchmark.printResult(insertResult);
      
      const searchResult = benchmark.benchmarkSearches(data.slice(0, 100));
      benchmark.printResult(searchResult);
      
      console.log(`Tree height: ${benchmark.tree.getHeight()}`);
    }
    
    console.log('\n===============================\n');
  }
}