#ifndef GRAPH_H
#define GRAPH_H

// Weighted graph stored as an adjacency list of hand-written nodes.
struct EdgeNode
{
    int to;
    int weight;
    EdgeNode *next;
};

class Graph
{
private:
    EdgeNode **adj;
    int vertices;
    bool directed;
    int edgeCount;

    void dfsVisit(int node, bool visited[], bool print);
    int dijkstra(int source, int dist[]);          // fills dist[], returns INF marker

public:
    static const int INF = 1000000000;
    static const int MAX_VERTICES = 1000;

    explicit Graph(int v, bool isDirected = false);
    ~Graph();
    Graph(const Graph&) = delete;
    Graph& operator=(const Graph&) = delete;

    bool addEdge(int from, int to, int weight = 1);
    void display();

    int getVertexCount() const { return vertices; }
    int getEdgeCount() const { return edgeCount; }

    void bfs(int start);
    void dfs(int start);

    // Dijkstra shortest paths (non-negative weights); prints distance to every vertex.
    void shortestPaths(int source);
    // Distance from source to target, or INF when unreachable.
    int shortestDistance(int source, int target);

    bool hasCycle();
    bool isConnected();                 // undirected graphs: is every vertex reachable from 0?

    // Minimum spanning tree (undirected graphs only). Both return the total weight of the
    // tree (or of the spanning forest when the graph is disconnected) and -1 for a directed graph.
    int primMST(int start = 0, bool print = true);
    int kruskalMST(bool print = true);
};

#endif
