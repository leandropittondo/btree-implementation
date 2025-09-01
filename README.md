# btree-implementation

I created this project because I am reading Designing data-intensive applications and I would like to see in practice how b-tree (index way of databases) really works.

To install dependencies:

```bash
bun install
```

To run:

```bash
bun run index.ts
```

## Key Features

### Core B-tree Operations:

- Insert with automatic node splitting
- Search functionality
- Delete with node merging
- In-order and level-order traversals

### Visualization:

- Console tree structure display
- DOT format export for Graphviz
- Level and in-order traversal output

### Performance Benchmarks:

- Comprehensive performance testing
- Tree order comparison
- Operations per second metrics

### B+ Tree Variant:

- Key-value storage in leaves
- Range queries
- Linked leaf nodes for efficient traversal
